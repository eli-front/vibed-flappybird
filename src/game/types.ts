export type GamePhase = 'ready' | 'playing' | 'gameOver';

export interface PipePair {
  id: number;
  x: number;
  gapY: number;
  gapHeight: number;
  width: number;
  passed: boolean;
}

export interface BirdState {
  y: number;
  velocity: number;
}

export interface GameState {
  phase: GamePhase;
  bird: BirdState;
  pipes: PipePair[];
  score: number;
}

export interface GameParams {
  gravity: number;
  flapVelocity: number;
  scrollSpeed: number;
  pipeSpacing: number;
  pipeWidth: number;
  pipeGapHeight: number;
  pipeCount: number;
  firstPipeX: number;
  recycleX: number;
  playerX: number;
  worldTop: number;
  worldBottom: number;
  birdRadius: number;
}

export const DEFAULT_PARAMS: GameParams = {
  gravity: -28,
  flapVelocity: 9,
  scrollSpeed: 10,
  pipeSpacing: 16,
  pipeWidth: 4,
  pipeGapHeight: 5.25,
  pipeCount: 6,
  firstPipeX: -28,
  recycleX: 6,
  playerX: 0,
  worldTop: 8,
  worldBottom: -2,
  birdRadius: 0.4
};

export const GAP_CENTER_MIN = 0.5;
export const GAP_CENTER_MAX = 7.5;
