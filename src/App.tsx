import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment } from './scene/Environment';
import { Pipes } from './scene/Pipes';
import { Hud } from './ui/Hud';
import { useRetroAudio } from './audio/useRetroAudio';
import {
  fetchLeaderboard,
  startLeaderboardRun,
  submitLeaderboardScore,
  type LeaderboardEntry,
  type RunToken
} from './leaderboard/api';
import {
  checkCollision,
  createInitialState,
  flapBird,
  stepBird,
  stepPipes
} from './game/logic';
import { DEFAULT_PARAMS, type GameState } from './game/types';

function GameScene({
  gameState,
  setGameState
}: {
  gameState: GameState;
  setGameState: Dispatch<SetStateAction<GameState>>;
}) {
  const { camera } = useThree();

  useEffect(() => {
    camera.position.set(0, 2, 0);
    camera.lookAt(0, 2, -20);
  }, [camera]);

  useFrame((_, delta) => {
    const cameraLerp = Math.min(1, delta * 8);
    const targetY = gameState.bird.y;
    camera.position.y += (targetY - camera.position.y) * cameraLerp;
    camera.lookAt(0, camera.position.y, -20);

    setGameState((previous) => {
      if (previous.phase !== 'playing') {
        return previous;
      }

      const bird = stepBird(previous.bird, delta, DEFAULT_PARAMS);
      const { pipes, score } = stepPipes(previous, delta, DEFAULT_PARAMS);

      if (checkCollision(bird, pipes, DEFAULT_PARAMS)) {
        return {
          ...previous,
          bird,
          pipes,
          score,
          phase: 'gameOver'
        };
      }

      return {
        ...previous,
        bird,
        pipes,
        score
      };
    });
  });

  return (
    <>
      <ambientLight intensity={0.45} />
      <hemisphereLight color="#b9e7ff" groundColor="#4e9f57" intensity={0.55} />
      <directionalLight position={[6, 10, 8]} intensity={1.1} castShadow />
      <Environment phase={gameState.phase} />
      <Pipes
        pipes={gameState.pipes}
        worldTop={DEFAULT_PARAMS.worldTop}
        worldBottom={DEFAULT_PARAMS.worldBottom}
      />
    </>
  );
}

function App() {
  const initialState = useMemo(() => createInitialState(DEFAULT_PARAMS), []);
  const [gameState, setGameState] = useState<GameState>(initialState);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardError, setLeaderboardError] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submitMessage, setSubmitMessage] = useState('');
  const [leaderboardExpanded, setLeaderboardExpanded] = useState(false);
  const [runToken, setRunToken] = useState<RunToken | null>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(gameState.phase);
  const phaseTransitionRef = useRef(gameState.phase);
  const previousScoreRef = useRef(gameState.score);
  const previousPhaseRef = useRef(gameState.phase);
  const {
    muted,
    toggleMuted,
    resumeIfSuspended,
    playFlap,
    playScore,
    playHit
  } = useRetroAudio();

  useEffect(() => {
    phaseRef.current = gameState.phase;
  }, [gameState.phase]);

  const refreshLeaderboard = useCallback(async () => {
    try {
      const entries = await fetchLeaderboard(25);
      setLeaderboard(entries);
      setLeaderboardError('');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to load leaderboard.';
      setLeaderboardError(message);
    }
  }, []);

  const beginRun = useCallback(async () => {
    try {
      const nextRunToken = await startLeaderboardRun();
      setRunToken(nextRunToken);
      setSubmitStatus('idle');
      setSubmitMessage('');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to start leaderboard run.';
      setRunToken(null);
      setSubmitStatus('error');
      setSubmitMessage(message);
    }
  }, []);

  const flap = useCallback(() => {
    if (phaseRef.current === 'gameOver') {
      return;
    }

    if (phaseRef.current !== 'playing' && !runToken) {
      void beginRun();
    }

    void resumeIfSuspended();
    playFlap();

    setGameState((previous) => {
      if (previous.phase === 'gameOver') {
        return previous;
      }

      return {
        ...previous,
        phase: 'playing',
        bird: flapBird(previous.bird, DEFAULT_PARAMS)
      };
    });
  }, [beginRun, playFlap, resumeIfSuspended, runToken]);

  const submitScore = useCallback(async () => {
    if (gameState.phase !== 'gameOver') {
      return;
    }

    if (!runToken) {
      setSubmitStatus('error');
      setSubmitMessage('Run token missing. Play another round to submit.');
      return;
    }

    setSubmitStatus('submitting');
    setSubmitMessage('');

    try {
      const result = await submitLeaderboardScore({
        runId: runToken.runId,
        token: runToken.token,
        score: gameState.score,
        name: playerName
      });
      setSubmitStatus('success');
      setSubmitMessage(`Saved. Best score ${result.bestScore} (rank #${result.rank}).`);
      await refreshLeaderboard();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to submit score.';
      setSubmitStatus('error');
      setSubmitMessage(message);
    }
  }, [gameState.phase, gameState.score, playerName, refreshLeaderboard, runToken]);

  useEffect(() => {
    if (gameState.score > previousScoreRef.current) {
      playScore();
    }

    previousScoreRef.current = gameState.score;
  }, [gameState.score, playScore]);

  useEffect(() => {
    if (previousPhaseRef.current !== 'gameOver' && gameState.phase === 'gameOver') {
      playHit();
    }

    previousPhaseRef.current = gameState.phase;
  }, [gameState.phase, playHit]);

  useEffect(() => {
    const previous = phaseTransitionRef.current;

    if (previous !== 'playing' && gameState.phase === 'playing') {
      void beginRun();
    }

    if (previous !== 'gameOver' && gameState.phase === 'gameOver') {
      setSubmitStatus('idle');
      setSubmitMessage('');
      setLeaderboardExpanded(false);
    }

    if (previous === 'gameOver' && gameState.phase === 'ready') {
      setRunToken(null);
    }

    phaseTransitionRef.current = gameState.phase;
  }, [beginRun, gameState.phase]);

  useEffect(() => {
    void refreshLeaderboard();
  }, [refreshLeaderboard]);

  useEffect(() => {
    const isNameInputFocused = (): boolean => {
      const activeElement = document.activeElement;
      return activeElement instanceof HTMLInputElement && activeElement.classList.contains('name-input');
    };

    const isFlapInput = (event: KeyboardEvent): boolean => {
      return (
        event.code === 'Space' ||
        event.code === 'ArrowUp' ||
        event.key === 'Space' ||
        event.key === ' ' ||
        event.key === 'Spacebar' ||
        event.key === 'ArrowUp'
      );
    };

    const isRestartInput = (event: KeyboardEvent): boolean => {
      return event.code === 'Enter' || event.code === 'KeyR' || event.key === 'Enter' || event.key === 'r' || event.key === 'R';
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (isNameInputFocused()) {
        return;
      }

      if (isFlapInput(event)) {
        event.preventDefault();
        flap();
      }

      if (isRestartInput(event)) {
        setGameState(createInitialState(DEFAULT_PARAMS));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    shellRef.current?.focus();

    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [flap]);

  const onPointerDown = () => {
    flap();
    shellRef.current?.focus();
  };

  return (
    <div
      className="app-shell"
      ref={shellRef}
      tabIndex={0}
      onPointerDown={onPointerDown}
    >
      <Canvas shadows dpr={[1, 2]}>
        <GameScene gameState={gameState} setGameState={setGameState} />
      </Canvas>
      <Hud
        phase={gameState.phase}
        score={gameState.score}
        muted={muted}
        onToggleMute={toggleMuted}
        playerName={playerName}
        onPlayerNameChange={setPlayerName}
        onSubmitScore={() => {
          void submitScore();
        }}
        submitStatus={submitStatus}
        submitMessage={submitMessage}
        leaderboard={leaderboard}
        leaderboardError={leaderboardError}
        leaderboardExpanded={leaderboardExpanded}
        onToggleLeaderboardExpanded={() => {
          setLeaderboardExpanded((value) => !value);
        }}
      />
    </div>
  );
}

export default App;
