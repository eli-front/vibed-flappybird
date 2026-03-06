import { type GamePhase } from '../game/types';

interface HudProps {
  phase: GamePhase;
  score: number;
}

export function Hud({ phase, score }: HudProps) {
  return (
    <div className="hud">
      <div className="score">Score: {score}</div>

      {phase === 'ready' && (
        <div className="panel">
          <h1>POV Flappy 3D</h1>
          <p>Press Space to start and flap.</p>
          <p>Avoid the pipe walls.</p>
        </div>
      )}

      {phase === 'gameOver' && (
        <div className="panel">
          <h2>Game Over</h2>
          <p>Final score: {score}</p>
          <p>Press Enter or R to restart.</p>
        </div>
      )}
    </div>
  );
}
