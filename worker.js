const encoder = new TextEncoder();
const jsonHeaders = {
  'content-type': 'application/json; charset=utf-8'
};

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: jsonHeaders
  });
}

function envNumber(value, fallback) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function toBase64Url(bytes) {
  let binary = '';
  for (let index = 0; index < bytes.length; index += 1) {
    binary += String.fromCharCode(bytes[index]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(value) {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized.padEnd(normalized.length + ((4 - (normalized.length % 4)) % 4), '=');
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes;
}

function timingSafeEqual(a, b) {
  if (a.length !== b.length) {
    return false;
  }

  let mismatch = 0;
  for (let index = 0; index < a.length; index += 1) {
    mismatch |= a[index] ^ b[index];
  }
  return mismatch === 0;
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', encoder.encode(value));
  const bytes = new Uint8Array(digest);
  let hex = '';
  for (const byte of bytes) {
    hex += byte.toString(16).padStart(2, '0');
  }
  return hex;
}

function getClientFingerprintInput(request) {
  const ip = request.headers.get('CF-Connecting-IP') ?? '0.0.0.0';
  const userAgent = request.headers.get('user-agent') ?? 'unknown';
  return `${ip}|${userAgent}`;
}

async function getClientBinding(request) {
  return sha256Hex(getClientFingerprintInput(request));
}

async function signPayload(payloadBase64, secret) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    {
      name: 'HMAC',
      hash: 'SHA-256'
    },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(payloadBase64));
  return toBase64Url(new Uint8Array(signature));
}

async function createToken(payload, secret) {
  const payloadBase64 = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signatureBase64 = await signPayload(payloadBase64, secret);
  return `${payloadBase64}.${signatureBase64}`;
}

async function verifyToken(token, secret) {
  const [payloadBase64, signatureBase64] = token.split('.');
  if (!payloadBase64 || !signatureBase64) {
    return null;
  }

  const expected = await signPayload(payloadBase64, secret);
  const expectedBytes = encoder.encode(expected);
  const actualBytes = encoder.encode(signatureBase64);

  if (!timingSafeEqual(expectedBytes, actualBytes)) {
    return null;
  }

  try {
    const payloadBytes = fromBase64Url(payloadBase64);
    return JSON.parse(new TextDecoder().decode(payloadBytes));
  } catch {
    return null;
  }
}

function normalizeName(inputName) {
  const raw = typeof inputName === 'string' ? inputName.trim() : '';
  const cleaned = raw.replace(/[^a-zA-Z0-9 _-]/g, '').slice(0, 16).trim();
  const displayName = cleaned.length > 0 ? cleaned : 'ANON';
  const nameNorm = displayName.toUpperCase();
  return { displayName, nameNorm };
}

async function checkRateLimit(env, request, keyPrefix, limit, windowSeconds) {
  if (!env.RATE_LIMIT_KV) {
    return true;
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? '0.0.0.0';
  const ipHash = (await sha256Hex(ip)).slice(0, 24);
  const bucket = Math.floor(Date.now() / 1000 / windowSeconds);
  const key = `rl:${keyPrefix}:${bucket}:${ipHash}`;
  const count = Number(await env.RATE_LIMIT_KV.get(key)) || 0;

  if (count >= limit) {
    return false;
  }

  await env.RATE_LIMIT_KV.put(key, String(count + 1), {
    expirationTtl: windowSeconds + 5
  });

  return true;
}

function parseSubmitPayload(payload) {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const { runId, token, score, name } = payload;
  if (typeof runId !== 'string' || typeof token !== 'string') {
    return null;
  }
  if (!Number.isInteger(score)) {
    return null;
  }
  if (typeof name !== 'undefined' && typeof name !== 'string') {
    return null;
  }

  return { runId, token, score, name };
}

async function handleRunStart(request, env) {
  const startLimit = envNumber(env.RATE_LIMIT_START_PER_MINUTE, 20);
  const allowed = await checkRateLimit(env, request, 'start', startLimit, 60);
  if (!allowed) {
    return jsonResponse({ error: 'Too many attempts. Slow down.' }, 429);
  }

  if (!env.LEADERBOARD_HMAC_SECRET) {
    return jsonResponse({ error: 'Server misconfigured.' }, 500);
  }

  const now = Math.floor(Date.now() / 1000);
  const ttlSeconds = envNumber(env.TOKEN_TTL_SECONDS, 600);
  const maxScore = envNumber(env.LEADERBOARD_MAX_SCORE, 9999);
  const runId = crypto.randomUUID();
  const bind = await getClientBinding(request);
  const payload = {
    runId,
    iat: now,
    exp: now + ttlSeconds,
    bind,
    maxScore
  };
  const token = await createToken(payload, env.LEADERBOARD_HMAC_SECRET);

  return jsonResponse({
    runId,
    token,
    expiresAt: payload.exp
  });
}

async function handleGetLeaderboard(request, env) {
  const readLimit = envNumber(env.RATE_LIMIT_READ_PER_MINUTE, 60);
  const allowed = await checkRateLimit(env, request, 'read', readLimit, 60);
  if (!allowed) {
    return jsonResponse({ error: 'Too many requests.' }, 429);
  }

  if (!env.DB) {
    return jsonResponse({ error: 'Database binding missing.' }, 500);
  }

  const url = new URL(request.url);
  const limitRaw = Number(url.searchParams.get('limit') ?? 25);
  const limit = Math.max(1, Math.min(50, Number.isFinite(limitRaw) ? Math.floor(limitRaw) : 25));
  const query = env.DB.prepare(
    `SELECT display_name AS name, best_score AS score, updated_at AS updatedAt
     FROM leaderboard_entries
     ORDER BY best_score DESC, updated_at ASC
     LIMIT ?1`
  ).bind(limit);
  const result = await query.all();

  return jsonResponse({
    entries: result.results ?? []
  });
}

async function handleSubmitScore(request, env) {
  const submitLimit = envNumber(env.RATE_LIMIT_SUBMIT_PER_MINUTE, 10);
  const allowed = await checkRateLimit(env, request, 'submit', submitLimit, 60);
  if (!allowed) {
    return jsonResponse({ error: 'Too many submissions. Try again in a minute.' }, 429);
  }

  if (!env.DB || !env.LEADERBOARD_HMAC_SECRET) {
    return jsonResponse({ error: 'Server misconfigured.' }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400);
  }

  const parsed = parseSubmitPayload(body);
  if (!parsed) {
    return jsonResponse({ error: 'Invalid payload.' }, 400);
  }

  const tokenPayload = await verifyToken(parsed.token, env.LEADERBOARD_HMAC_SECRET);
  if (!tokenPayload) {
    return jsonResponse({ error: 'Invalid submission token.' }, 401);
  }

  const now = Math.floor(Date.now() / 1000);
  if (tokenPayload.runId !== parsed.runId || tokenPayload.exp < now) {
    return jsonResponse({ error: 'Submission token expired or mismatched.' }, 401);
  }

  const bind = await getClientBinding(request);
  if (tokenPayload.bind !== bind) {
    return jsonResponse({ error: 'Submission context mismatch.' }, 401);
  }

  const maxScore = envNumber(tokenPayload.maxScore, envNumber(env.LEADERBOARD_MAX_SCORE, 9999));
  if (parsed.score < 0 || parsed.score > maxScore) {
    return jsonResponse({ error: 'Invalid score value.' }, 400);
  }

  try {
    await env.DB.prepare('INSERT INTO used_runs (run_id, created_at) VALUES (?1, ?2)')
      .bind(parsed.runId, Date.now())
      .run();
  } catch {
    return jsonResponse({ error: 'This run was already submitted.' }, 409);
  }

  const name = normalizeName(parsed.name);
  const updatedAt = Date.now();

  await env.DB.prepare(
    `INSERT INTO leaderboard_entries (name_norm, display_name, best_score, updated_at)
     VALUES (?1, ?2, ?3, ?4)
     ON CONFLICT(name_norm) DO UPDATE SET
       display_name = excluded.display_name,
       best_score = CASE
         WHEN excluded.best_score > leaderboard_entries.best_score
         THEN excluded.best_score
         ELSE leaderboard_entries.best_score
       END,
       updated_at = CASE
         WHEN excluded.best_score > leaderboard_entries.best_score
         THEN excluded.updated_at
         ELSE leaderboard_entries.updated_at
       END`
  )
    .bind(name.nameNorm, name.displayName, parsed.score, updatedAt)
    .run();

  const bestResult = await env.DB.prepare('SELECT best_score AS bestScore FROM leaderboard_entries WHERE name_norm = ?1')
    .bind(name.nameNorm)
    .first();
  const bestScore = Number(bestResult?.bestScore ?? parsed.score);

  const rankResult = await env.DB.prepare(
    'SELECT CAST(COUNT(*) + 1 AS INTEGER) AS rank FROM leaderboard_entries WHERE best_score > ?1'
  )
    .bind(bestScore)
    .first();
  const rank = Number(rankResult?.rank ?? 1);

  return jsonResponse(
    {
      ok: true,
      bestScore,
      rank
    },
    201
  );
}

function notFound() {
  return jsonResponse({ error: 'Not found.' }, 404);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method.toUpperCase();

    if (path.startsWith('/api/')) {
      if (path === '/api/run/start' && method === 'POST') {
        return handleRunStart(request, env);
      }
      if (path === '/api/leaderboard' && method === 'GET') {
        return handleGetLeaderboard(request, env);
      }
      if (path === '/api/leaderboard/submit' && method === 'POST') {
        return handleSubmitScore(request, env);
      }
      return notFound();
    }

    return env.ASSETS.fetch(request);
  }
};
