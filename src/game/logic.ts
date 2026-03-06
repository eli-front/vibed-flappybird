import {
  DEFAULT_PARAMS,
  GAP_CENTER_MAX,
  GAP_CENTER_MIN,
  type BirdState,
  type GameParams,
  type GameState,
  type PipePair
} from './types';

function randomGapY(random: () => number): number {
  return GAP_CENTER_MIN + random() * (GAP_CENTER_MAX - GAP_CENTER_MIN);
}

export function createInitialState(
  params: GameParams = DEFAULT_PARAMS,
  random: () => number = Math.random
): GameState {
  const pipes: PipePair[] = Array.from({ length: params.pipeCount }, (_, index) => ({
    id: index,
    x: params.firstPipeX - index * params.pipeSpacing,
    gapY: randomGapY(random),
    gapHeight: params.pipeGapHeight,
    width: params.pipeWidth,
    passed: false
  }));

  return {
    phase: 'ready',
    bird: { y: 3, velocity: 0 },
    pipes,
    score: 0
  };
}

export function flapBird(bird: BirdState, params: GameParams = DEFAULT_PARAMS): BirdState {
  return {
    ...bird,
    velocity: params.flapVelocity
  };
}

export function stepBird(
  bird: BirdState,
  delta: number,
  params: GameParams = DEFAULT_PARAMS
): BirdState {
  const velocity = bird.velocity + params.gravity * delta;
  const y = bird.y + velocity * delta;

  return {
    y,
    velocity
  };
}

export function stepPipes(
  state: GameState,
  delta: number,
  params: GameParams = DEFAULT_PARAMS,
  random: () => number = Math.random
): Pick<GameState, 'pipes' | 'score'> {
  let score = state.score;

  const moved = state.pipes.map((pipe) => {
    const x = pipe.x + params.scrollSpeed * delta;
    const passed = pipe.passed || x >= params.playerX;

    if (!pipe.passed && passed) {
      score += 1;
    }

    return {
      ...pipe,
      x,
      passed
    };
  });

  let leadX = Math.min(...moved.map((pipe) => pipe.x));

  const recycled = moved.map((pipe) => {
    if (pipe.x <= params.recycleX) {
      return pipe;
    }

    const nextX = leadX - params.pipeSpacing;
    leadX = nextX;

    return {
      ...pipe,
      x: nextX,
      gapY: randomGapY(random),
      passed: false
    };
  });

  return {
    pipes: recycled,
    score
  };
}

export function checkCollision(
  bird: BirdState,
  pipes: PipePair[],
  params: GameParams = DEFAULT_PARAMS
): boolean {
  if (bird.y + params.birdRadius > params.worldTop || bird.y - params.birdRadius < params.worldBottom) {
    return true;
  }

  return pipes.some((pipe) => {
    const withinPipeX = Math.abs(pipe.x - params.playerX) <= pipe.width / 2;

    if (!withinPipeX) {
      return false;
    }

    const gapTop = pipe.gapY + pipe.gapHeight / 2;
    const gapBottom = pipe.gapY - pipe.gapHeight / 2;

    return bird.y + params.birdRadius > gapTop || bird.y - params.birdRadius < gapBottom;
  });
}
