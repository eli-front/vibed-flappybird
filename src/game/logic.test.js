import { describe, expect, it } from 'vitest';
import { checkCollision, createInitialState, flapBird, stepBird, stepPipes } from './logic';
import { DEFAULT_PARAMS } from './types';
const fixedRandom = () => 0.5;
describe('game logic', () => {
    it('applies flap impulse and gravity to bird motion', () => {
        const start = { y: 2, velocity: 0 };
        const flapped = flapBird(start, DEFAULT_PARAMS);
        const stepped = stepBird(flapped, 0.1, DEFAULT_PARAMS);
        expect(flapped.velocity).toBe(DEFAULT_PARAMS.flapVelocity);
        expect(stepped.velocity).toBeCloseTo(DEFAULT_PARAMS.flapVelocity + DEFAULT_PARAMS.gravity * 0.1, 6);
        expect(stepped.y).toBeGreaterThan(start.y);
    });
    it('increments score once when passing a pipe', () => {
        const state = createInitialState(DEFAULT_PARAMS, fixedRandom);
        const custom = {
            ...state,
            phase: 'playing',
            score: 0,
            pipes: [
                {
                    ...state.pipes[0],
                    x: -0.2,
                    passed: false
                }
            ]
        };
        const next = stepPipes(custom, 0.05, DEFAULT_PARAMS, fixedRandom);
        expect(next.score).toBe(1);
        expect(next.pipes[0].passed).toBe(true);
    });
    it('recycles passed pipes forward and resets passed state', () => {
        const state = createInitialState(DEFAULT_PARAMS, fixedRandom);
        const custom = {
            ...state,
            phase: 'playing',
            pipes: [
                { ...state.pipes[0], x: DEFAULT_PARAMS.recycleX + 0.1, passed: true },
                { ...state.pipes[1], x: -40, passed: false }
            ]
        };
        const next = stepPipes(custom, 0.01, DEFAULT_PARAMS, () => 0);
        expect(next.pipes[0].x).toBeLessThan(next.pipes[1].x);
        expect(next.pipes[0].passed).toBe(false);
    });
    it('detects collision with bounds and with pipes', () => {
        const state = createInitialState(DEFAULT_PARAMS, fixedRandom);
        const boundsHit = checkCollision({ y: DEFAULT_PARAMS.worldTop, velocity: 0 }, state.pipes, DEFAULT_PARAMS);
        expect(boundsHit).toBe(true);
        const collidingPipe = {
            ...state.pipes[0],
            x: DEFAULT_PARAMS.playerX,
            gapY: 0,
            gapHeight: 2
        };
        const pipeHit = checkCollision({ y: 3, velocity: 0 }, [collidingPipe], DEFAULT_PARAMS);
        expect(pipeHit).toBe(true);
    });
});
