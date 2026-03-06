import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { CanvasTexture, NearestFilter, RepeatWrapping, type Group } from 'three';

function createRetroFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return null;
  }

  ctx.fillStyle = '#7cc84f';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < canvas.height; y += 16) {
    ctx.fillStyle = (y / 16) % 2 === 0 ? '#6fba48' : '#85d457';
    ctx.fillRect(0, y, canvas.width, 8);
  }

  for (let x = 0; x < canvas.width; x += 16) {
    ctx.fillStyle = (x / 16) % 2 === 0 ? '#5f9e3c' : '#4f8d32';
    ctx.fillRect(x, 0, 2, canvas.height);
  }

  for (let y = 8; y < canvas.height; y += 24) {
    ctx.fillStyle = 'rgba(228, 255, 176, 0.35)';
    ctx.fillRect(0, y, canvas.width, 3);
  }

  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(18, 130);
  texture.magFilter = NearestFilter;
  texture.minFilter = NearestFilter;
  return texture;
}

export function Environment() {
  const cloudLayerRef = useRef<Group>(null);
  const skylineLayerRef = useRef<Group>(null);
  const floorTexture = useMemo(createRetroFloorTexture, []);

  const cloudTiles = useMemo(() => {
    return Array.from({ length: 10 }, (_, index) => ({
      x: ((index % 5) - 2) * 6 + ((index * 3) % 2),
      y: 4.5 + ((index * 13) % 5) * 0.35,
      z: -index * 20,
      size: 1.4 + ((index * 17) % 4) * 0.3
    }));
  }, []);

  const skylineTiles = useMemo(() => {
    return Array.from({ length: 12 }, (_, index) => ({
      x: ((index % 6) - 3) * 6,
      y: -1.2,
      z: -index * 18,
      width: 5 + (index % 3) * 2,
      height: 2 + ((index * 11) % 5) * 0.55
    }));
  }, []);

  useFrame((_, delta) => {
    if (floorTexture) {
      floorTexture.offset.y = (floorTexture.offset.y + delta * 0.85) % 1;
    }

    if (cloudLayerRef.current) {
      cloudLayerRef.current.position.z += delta * 3.2;
      if (cloudLayerRef.current.position.z > 20) {
        cloudLayerRef.current.position.z -= 40;
      }
    }

    if (skylineLayerRef.current) {
      skylineLayerRef.current.position.z += delta * 1.8;
      if (skylineLayerRef.current.position.z > 18) {
        skylineLayerRef.current.position.z -= 36;
      }
    }
  });

  return (
    <>
      <color attach="background" args={['#80d6ff']} />
      <fog attach="fog" args={['#80d6ff', 16, 130]} />

      <mesh position={[0, 8, -70]}>
        <planeGeometry args={[120, 40]} />
        <meshBasicMaterial color="#a8e8ff" />
      </mesh>

      <group ref={skylineLayerRef}>
        {skylineTiles.map((tile, index) => (
          <mesh key={index} position={[tile.x, tile.y, tile.z]}>
            <boxGeometry args={[tile.width, tile.height, 0.4]} />
            <meshToonMaterial color="#70b55a" />
          </mesh>
        ))}
      </group>

      <group ref={cloudLayerRef}>
        {cloudTiles.map((cloud, index) => (
          <group key={index} position={[cloud.x, cloud.y, cloud.z]}>
            <mesh position={[-cloud.size * 0.35, 0, 0]}>
              <sphereGeometry args={[cloud.size * 0.45, 8, 8]} />
              <meshToonMaterial color="#f8fcff" />
            </mesh>
            <mesh position={[0, cloud.size * 0.05, 0]}>
              <sphereGeometry args={[cloud.size * 0.6, 8, 8]} />
              <meshToonMaterial color="#f4fbff" />
            </mesh>
            <mesh position={[cloud.size * 0.45, 0, 0]}>
              <sphereGeometry args={[cloud.size * 0.42, 8, 8]} />
              <meshToonMaterial color="#edf7ff" />
            </mesh>
          </group>
        ))}
      </group>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, -36]} receiveShadow>
        <planeGeometry args={[32, 300]} />
        <meshToonMaterial map={floorTexture ?? undefined} color="#78be4b" />
      </mesh>
    </>
  );
}
