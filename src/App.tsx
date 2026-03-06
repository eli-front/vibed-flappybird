import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment } from './scene/Environment';
import { Pipes } from './scene/Pipes';
import { Hud } from './ui/Hud';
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
      <ambientLight intensity={0.6} />
      <directionalLight position={[6, 10, 8]} intensity={1} castShadow />
      <Environment />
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
  const shellRef = useRef<HTMLDivElement>(null);

  const flap = () => {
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
  };

  useEffect(() => {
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
  }, []);

  const onPointerDown = () => {
    flap();
    shellRef.current?.focus();
  };

  const onShellKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const nativeEvent = event.nativeEvent;
    const isFlap =
      nativeEvent.code === 'Space' ||
      nativeEvent.code === 'ArrowUp' ||
      nativeEvent.key === 'Space' ||
      nativeEvent.key === ' ' ||
      nativeEvent.key === 'Spacebar' ||
      nativeEvent.key === 'ArrowUp';

    if (isFlap) {
      event.preventDefault();
      flap();
    }
  };

  return (
    <div
      className="app-shell"
      ref={shellRef}
      tabIndex={0}
      onPointerDown={onPointerDown}
      onKeyDown={onShellKeyDown}
    >
      <Canvas shadows dpr={[1, 2]}>
        <GameScene gameState={gameState} setGameState={setGameState} />
      </Canvas>
      <Hud phase={gameState.phase} score={gameState.score} />
    </div>
  );
}

export default App;
