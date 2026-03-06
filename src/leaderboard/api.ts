export interface LeaderboardEntry {
  name: string;
  score: number;
  updatedAt: number;
}

export interface RunToken {
  runId: string;
  token: string;
  expiresAt: number;
}

export interface SubmitScoreInput {
  runId: string;
  token: string;
  score: number;
  name?: string;
}

export interface SubmitScoreResult {
  ok: true;
  bestScore: number;
  rank: number;
}

async function readJson<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type') ?? '';

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      if (contentType.includes('application/json')) {
        const payload = (await response.json()) as { error?: string };
        if (payload.error) {
          message = payload.error;
        }
      } else {
        const body = await response.text();
        if (body.includes('<!doctype html')) {
          message = 'Leaderboard API returned HTML instead of JSON. Run the app through Wrangler, or proxy /api to Wrangler dev.';
        }
      }
    } catch {
      // Ignore JSON parsing errors and keep generic message.
    }
    throw new Error(message);
  }

  if (!contentType.includes('application/json')) {
    const body = await response.text();
    if (body.includes('<!doctype html')) {
      throw new Error('Leaderboard API returned HTML instead of JSON. Run with `bun run cf:dev`, or run Wrangler dev on :8787 with Vite proxy.');
    }
    throw new Error('Leaderboard API did not return JSON.');
  }

  return (await response.json()) as T;
}

export async function fetchLeaderboard(limit = 25): Promise<LeaderboardEntry[]> {
  const response = await fetch(`/api/leaderboard?limit=${limit}`);
  const payload = await readJson<{ entries: LeaderboardEntry[] }>(response);
  return payload.entries;
}

export async function startLeaderboardRun(): Promise<RunToken> {
  const response = await fetch('/api/run/start', {
    method: 'POST',
    headers: {
      'content-type': 'application/json'
    },
    body: '{}'
  });

  return readJson<RunToken>(response);
}

export async function submitLeaderboardScore(input: SubmitScoreInput): Promise<SubmitScoreResult> {
  const response = await fetch('/api/leaderboard/submit', {
    method: 'POST',
    headers: {
      'content-type': 'application/json'
    },
    body: JSON.stringify(input)
  });

  return readJson<SubmitScoreResult>(response);
}
