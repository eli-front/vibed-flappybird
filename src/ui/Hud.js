import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
import {} from '../game/types';
export function Hud({ phase, score }) {
    return (_jsxs("div", { className: "hud", children: [_jsxs("div", { className: "score", children: ["Score: ", score] }), phase === 'ready' && (_jsxs("div", { className: "panel", children: [_jsx("h1", { children: "POV Flappy 3D" }), _jsx("p", { children: "Press Space to start and flap." }), _jsx("p", { children: "Avoid the pipe walls." })] })), phase === 'gameOver' && (_jsxs("div", { className: "panel", children: [_jsx("h2", { children: "Game Over" }), _jsxs("p", { children: ["Final score: ", score] }), _jsx("p", { children: "Press Enter or R to restart." })] }))] }));
}
