import { Fragment } from 'react';
import { type PipePair } from '../game/types';

interface PipesProps {
  pipes: PipePair[];
  worldTop: number;
  worldBottom: number;
}

export function Pipes({ pipes, worldTop, worldBottom }: PipesProps) {
  const tunnelWidth = 14;
  const radius = 2;
  const widthScale = tunnelWidth / (radius * 2);
  const verticalOverscan = 20;
  const extendedTop = worldTop + verticalOverscan;
  const extendedBottom = worldBottom - verticalOverscan;
  const renderPipes = [...pipes]
    .filter((pipe) => pipe.x <= 8)
    .sort((a, b) => b.x - a.x);

  return (
    <group>
      {renderPipes.map((pipe) => {
        const halfGap = pipe.gapHeight / 2;
        const topHeight = extendedTop - (pipe.gapY + halfGap);
        const bottomHeight = pipe.gapY - halfGap - extendedBottom;

        return (
          <Fragment key={pipe.id}>
            <mesh
              position={[0, extendedBottom + bottomHeight / 2, pipe.x]}
              scale={[widthScale, 1, widthScale]}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[radius, radius, bottomHeight, 8]} />
              <meshToonMaterial color="#63b836" emissive="#316f1f" emissiveIntensity={0.22} />
            </mesh>
            <mesh
              position={[0, extendedTop - topHeight / 2, pipe.x]}
              scale={[widthScale, 1, widthScale]}
              castShadow
              receiveShadow
            >
              <cylinderGeometry args={[radius, radius, topHeight, 8]} />
              <meshToonMaterial color="#79d745" emissive="#3b8b25" emissiveIntensity={0.18} />
            </mesh>
          </Fragment>
        );
      })}
    </group>
  );
}
