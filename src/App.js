import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment } from './scene/Environment';
import { Pipes } from './scene/Pipes';
import { Hud } from './ui/Hud';
import { checkCollision, createInitialState, flapBird, stepBird, stepPipes } from './game/logic';
import { DEFAULT_PARAMS } from './game/types';
function GameScene({ gameState, setGameState }) {
    const { camera } = useThree();
    useEffect(() => {
        camera.position.set(0, 2, 0);
        camera.lookAt(0, 2, -20);
    }, [camera]);
    useFrame((_, delta) => {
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
    return (_jsxs(_Fragment, { children: [_jsx("ambientLight", { intensity: 0.6 }), _jsx("directionalLight", { position: [6, 10, 8], intensity: 1, castShadow: true }), _jsx(Environment, {}), _jsx(Pipes, { pipes: gameState.pipes, worldTop: DEFAULT_PARAMS.worldTop, worldBottom: DEFAULT_PARAMS.worldBottom })] }));
}
function App() {
    const initialState = useMemo(() => createInitialState(DEFAULT_PARAMS), []);
    const [gameState, setGameState] = useState(initialState);
    useEffect(() => {
        const isFlapInput = (event) => {
            return (event.code === 'Space' ||
                event.code === 'ArrowUp' ||
                event.key === ' ' ||
                event.key === 'Spacebar' ||
                event.key === 'ArrowUp');
        };
        const isRestartInput = (event) => {
            return event.code === 'Enter' || event.code === 'KeyR' || event.key === 'Enter' || event.key === 'r' || event.key === 'R';
        };
        const onKeyDown = (event) => {
            if (isFlapInput(event)) {
                event.preventDefault();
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
            }
            if (isRestartInput(event)) {
                setGameState(createInitialState(DEFAULT_PARAMS));
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
        };
    }, []);
    return (_jsxs("div", { className: "app-shell", children: [_jsx(Canvas, { shadows: true, dpr: [1, 2], children: _jsx(GameScene, { gameState: gameState, setGameState: setGameState }) }), _jsx(Hud, { phase: gameState.phase, score: gameState.score })] }));
}
export default App;
