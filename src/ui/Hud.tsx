import { type GamePhase } from '../game/types';

interface HudProps {
  phase: GamePhase;
  score: number;
  muted: boolean;
  onToggleMute: () => void;
}

export function Hud({ phase, score, muted, onToggleMute }: HudProps) {
  return (
    <div className="hud">
      <div className="hud-row">
        <div className="score">Score: {score}</div>
        <button
          type="button"
          className="mute-toggle"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={(event) => {
            event.stopPropagation();
            onToggleMute();
          }}
        >
          {muted ? 'Sound: OFF' : 'Sound: ON'}
        </button>
      </div>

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
