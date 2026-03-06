import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Fragment } from 'react';
import {} from '../game/types';
export function Pipes({ pipes, worldTop, worldBottom }) {
    return (_jsx("group", { children: pipes.map((pipe) => {
            const halfGap = pipe.gapHeight / 2;
            const topHeight = worldTop - (pipe.gapY + halfGap);
            const bottomHeight = pipe.gapY - halfGap - worldBottom;
            return (_jsxs(Fragment, { children: [_jsxs("mesh", { position: [-3, worldBottom + bottomHeight / 2, pipe.x], castShadow: true, receiveShadow: true, children: [_jsx("boxGeometry", { args: [2.5, bottomHeight, pipe.width] }), _jsx("meshStandardMaterial", { color: "#2f8f2f" })] }), _jsxs("mesh", { position: [-3, worldTop - topHeight / 2, pipe.x], castShadow: true, receiveShadow: true, children: [_jsx("boxGeometry", { args: [2.5, topHeight, pipe.width] }), _jsx("meshStandardMaterial", { color: "#317f31" })] }), _jsxs("mesh", { position: [3, worldBottom + bottomHeight / 2, pipe.x], castShadow: true, receiveShadow: true, children: [_jsx("boxGeometry", { args: [2.5, bottomHeight, pipe.width] }), _jsx("meshStandardMaterial", { color: "#2f8f2f" })] }), _jsxs("mesh", { position: [3, worldTop - topHeight / 2, pipe.x], castShadow: true, receiveShadow: true, children: [_jsx("boxGeometry", { args: [2.5, topHeight, pipe.width] }), _jsx("meshStandardMaterial", { color: "#317f31" })] })] }, pipe.id));
        }) }));
}
