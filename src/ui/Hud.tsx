import { type GamePhase } from '../game/types';
import { type LeaderboardEntry } from '../leaderboard/api';

interface HudProps {
  phase: GamePhase;
  score: number;
  muted: boolean;
  onToggleMute: () => void;
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  onSubmitScore: () => void;
  submitStatus: 'idle' | 'submitting' | 'success' | 'error';
  submitMessage: string;
  leaderboard: LeaderboardEntry[];
  leaderboardError: string;
  leaderboardExpanded: boolean;
  onToggleLeaderboardExpanded: () => void;
}

export function Hud({
  phase,
  score,
  muted,
  onToggleMute,
  playerName,
  onPlayerNameChange,
  onSubmitScore,
  submitStatus,
  submitMessage,
  leaderboard,
  leaderboardError,
  leaderboardExpanded,
  onToggleLeaderboardExpanded
}: HudProps) {
  const canSubmit = phase === 'gameOver' && submitStatus !== 'submitting' && submitStatus !== 'success';
  const visibleEntries = leaderboardExpanded ? leaderboard : leaderboard.slice(0, 3);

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
          {submitStatus !== 'success' && (
            <div className="leaderboard-submit-row">
              <input
                type="text"
                className="name-input"
                maxLength={16}
                placeholder="Name (optional)"
                value={playerName}
                onPointerDown={(event) => event.stopPropagation()}
                onChange={(event) => onPlayerNameChange(event.target.value)}
              />
              <button
                type="button"
                className="submit-score-button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={(event) => {
                  event.stopPropagation();
                  onSubmitScore();
                }}
                disabled={!canSubmit}
              >
                {submitStatus === 'submitting' ? 'Submitting...' : 'Submit Score'}
              </button>
            </div>
          )}
          {submitMessage && <p className="submit-message">{submitMessage}</p>}
          <p>Press Enter or R to restart.</p>
        </div>
      )}

      <div className="leaderboard-panel">
        <div className="leaderboard-header-row">
          <h3>Leaderboard</h3>
          <button
            type="button"
            className="leaderboard-toggle"
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              onToggleLeaderboardExpanded();
            }}
          >
            {leaderboardExpanded ? 'Show Top 3' : 'View Full'}
          </button>
        </div>
        {leaderboardError ? (
          <p className="leaderboard-error">{leaderboardError}</p>
        ) : (
          <ol className="leaderboard-list">
            {visibleEntries.map((entry, index) => (
              <li key={`${entry.name}-${entry.score}-${entry.updatedAt}-${index}`}>
                <span>{entry.name}</span>
                <span>{entry.score}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
