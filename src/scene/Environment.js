import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo } from 'react';
export function Environment() {
    const starPositions = useMemo(() => {
        return Array.from({ length: 80 }, (_, index) => {
            const x = (index % 16) - 8;
            const y = 4 + ((index * 7) % 8);
            const z = -10 - Math.floor(index / 2) * 6;
            return { x, y, z };
        });
    }, []);
    return (_jsxs(_Fragment, { children: [_jsx("color", { attach: "background", args: ['#8fd3ff'] }), _jsx("fog", { attach: "fog", args: ['#8fd3ff', 10, 100] }), _jsxs("mesh", { rotation: [-Math.PI / 2, 0, 0], position: [0, -2, -24], receiveShadow: true, children: [_jsx("planeGeometry", { args: [30, 220] }), _jsx("meshStandardMaterial", { color: "#7ecf66" })] }), starPositions.map((star, index) => (_jsxs("mesh", { position: [star.x, star.y, star.z], children: [_jsx("sphereGeometry", { args: [0.04, 8, 8] }), _jsx("meshStandardMaterial", { color: "#f2fbff", emissive: "#f2fbff", emissiveIntensity: 0.2 })] }, index)))] }));
}
