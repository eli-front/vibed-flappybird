import { useFrame, useThree } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { type Group } from 'three';
import { DEFAULT_PARAMS, type GamePhase } from '../game/types';

interface EnvironmentProps {
  phase: GamePhase;
}

const PIPE_LANE_HALF_WIDTH = 10;
const SCATTER_WIDTH = 160;
const SCATTER_DEPTH = 168;
const CLOUD_SPAN = 240;
const LAND_SPAN = SCATTER_DEPTH;
const LAND_SCROLL_SPEED = DEFAULT_PARAMS.scrollSpeed;
const CLOUD_SCROLL_SPEED = 4.2;
const SCROLL_WINDOW_LEAD = 24;

function random(seed: number) {
  const value = Math.sin(seed * 127.1) * 43758.5453123;
  return value - Math.floor(value);
}

function sideLaneX(seed: number) {
  let x = -SCATTER_WIDTH / 2 + random(seed) * SCATTER_WIDTH;
  if (Math.abs(x) < PIPE_LANE_HALF_WIDTH) {
    x = x < 0 ? x - PIPE_LANE_HALF_WIDTH : x + PIPE_LANE_HALF_WIDTH;
  }
  return x;
}

function terrainOffset(x: number, z: number) {
  const broad = Math.sin((x + 16) * 0.05) * 0.24 + Math.cos((z - 12) * 0.04) * 0.2;
  const ripple = Math.sin((x - z) * 0.03) * 0.1;
  return broad + ripple;
}

export function Environment({ phase }: EnvironmentProps) {
  const { camera } = useThree();
  const cameraBaseY = 2;
  const hillLayerRefs = useRef<Group[]>([]);
  const cloudLayerRefs = useRef<Group[]>([]);
  const groundLayerRefs = useRef<Group[]>([]);
  const landScrollRef = useRef(0);
  const cloudScrollRef = useRef(0);

  const cloudTiles = useMemo(() => {
    return Array.from({ length: 18 }, (_, index) => {
      let x = -100 + random(index + 201) * 200;
      if (Math.abs(x) < PIPE_LANE_HALF_WIDTH + 12) {
        x = x < 0 ? x - (PIPE_LANE_HALF_WIDTH + 12) : x + (PIPE_LANE_HALF_WIDTH + 12);
      }

      return {
        x,
        y: 5.1 + random(index + 221) * 3.4,
        z: -random(index + 241) * CLOUD_SPAN,
        size: 2.8 + random(index + 261) * 2.4
      };
    });
  }, []);

  const hillTiles = useMemo(() => {
    return Array.from({ length: 12 }, (_, index) => ({
      x: ((index % 6) - 3) * 7,
      y: -2.6,
      z: -index * 14,
      radius: 2.6 + ((index * 11) % 4) * 0.55,
      shade: index % 2 === 0 ? '#69af5b' : '#5fa552'
    }));
  }, []);

  const groundPatches = useMemo(() => {
    const columns = 22;
    const rows = 14;

    return Array.from({ length: columns * rows }, (_, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      return {
        x: (column - (columns - 1) / 2) * 8.4 + ((row + column) % 2) * 0.75,
        z: -row * 12,
        radius: 1.6 + ((index * 3) % 4) * 0.22,
        height: 0.45 + ((index * 5) % 3) * 0.08,
        shade: index % 3 === 0 ? '#6cb95b' : index % 3 === 1 ? '#61ad53' : '#74c567'
      };
    });
  }, []);

  const terrainMounds = useMemo(() => {
    return Array.from({ length: 64 }, (_, index) => ({
      x: -100 + random(index + 15001) * 200,
      z: -random(index + 15211) * SCATTER_DEPTH,
      radius: 4.2 + random(index + 15411) * 2.8,
      lift: 0.25 + random(index + 15611) * 0.35,
      shade: index % 2 === 0 ? '#629f4f' : '#568f45'
    }));
  }, []);

  const flowerPatches = useMemo(() => {
    return Array.from({ length: 110 }, (_, index) => {
      return {
        x: sideLaneX(index + 1),
        z: -random(index + 211) * SCATTER_DEPTH,
        stemHeight: 0.5 + random(index + 911) * 0.28,
        bloomSize: 0.22 + random(index + 551) * 0.14,
        bloomColor:
          index % 4 === 0 ? '#ff4c6a' : index % 4 === 1 ? '#ffd84f' : index % 4 === 2 ? '#ff7fd9' : '#8b6cff'
      };
    });
  }, []);

  const mushroomPatches = useMemo(() => {
    return Array.from({ length: 70 }, (_, index) => ({
      x: sideLaneX(index + 3001),
      z: -random(index + 3211) * SCATTER_DEPTH,
      stemHeight: 0.22 + random(index + 3411) * 0.16,
      capSize: 0.16 + random(index + 3611) * 0.11,
      capColor: index % 2 === 0 ? '#ff9a4a' : '#ff5d7f'
    }));
  }, []);

  const crystalPatches = useMemo(() => {
    return Array.from({ length: 42 }, (_, index) => ({
      x: sideLaneX(index + 5001),
      z: -random(index + 5211) * SCATTER_DEPTH,
      size: 0.2 + random(index + 5411) * 0.23,
      hue: index % 3 === 0 ? '#79d4ff' : index % 3 === 1 ? '#9a8cff' : '#86ffe2'
    }));
  }, []);

  const shrubPatches = useMemo(() => {
    return Array.from({ length: 54 }, (_, index) => ({
      x: sideLaneX(index + 7001),
      z: -random(index + 7211) * SCATTER_DEPTH,
      size: 0.35 + random(index + 7411) * 0.25,
      hue: index % 2 === 0 ? '#5ca650' : '#73bf5f'
    }));
  }, []);

  const runeStonePatches = useMemo(() => {
    return Array.from({ length: 28 }, (_, index) => ({
      x: sideLaneX(index + 9001),
      z: -random(index + 9211) * SCATTER_DEPTH,
      height: 0.35 + random(index + 9411) * 0.3,
      tilt: (random(index + 9611) - 0.5) * 0.45
    }));
  }, []);

  const lanternPatches = useMemo(() => {
    return Array.from({ length: 32 }, (_, index) => ({
      x: sideLaneX(index + 11001),
      z: -random(index + 11211) * SCATTER_DEPTH,
      postHeight: 0.45 + random(index + 11411) * 0.28,
      glow: index % 2 === 0 ? '#ffe790' : '#d6ff97'
    }));
  }, []);

  useFrame((_, delta) => {
    if (phase === 'playing') {
      landScrollRef.current += delta * LAND_SCROLL_SPEED;
      cloudScrollRef.current += delta * CLOUD_SCROLL_SPEED;
    }

    const landPhase = landScrollRef.current % LAND_SPAN;
    const cloudPhase = cloudScrollRef.current % CLOUD_SPAN;

    for (const cloudLayer of cloudLayerRefs.current) {
      // Cancel camera-follow vertical motion so clouds don't react to bird movement.
      cloudLayer.position.y = camera.position.y - cameraBaseY;
    }

    cloudLayerRefs.current.forEach((cloudLayer, index) => {
      cloudLayer.position.z = SCROLL_WINDOW_LEAD + cloudPhase - index * CLOUD_SPAN;
    });

    hillLayerRefs.current.forEach((hillLayer, index) => {
      hillLayer.position.z = SCROLL_WINDOW_LEAD + landPhase - index * LAND_SPAN;
    });

    groundLayerRefs.current.forEach((groundLayer, index) => {
      groundLayer.position.z = SCROLL_WINDOW_LEAD + landPhase - index * LAND_SPAN;
    });
  });

  return (
    <>
      <color attach="background" args={['#80d6ff']} />
      <fog attach="fog" args={['#80d6ff', 16, 130]} />

      <mesh position={[0, 8, -70]}>
        <planeGeometry args={[120, 40]} />
        <meshBasicMaterial color="#a8e8ff" />
      </mesh>

      {[SCROLL_WINDOW_LEAD, SCROLL_WINDOW_LEAD - LAND_SPAN].map((offset, layerIndex) => (
        <group
          key={`hill-layer-${layerIndex}`}
          position={[0, 0, offset]}
          ref={(node) => {
            if (node) {
              hillLayerRefs.current[layerIndex] = node;
            }
          }}
        >
          {hillTiles.map((hill, index) => (
            <mesh key={`hill-${layerIndex}-${index}`} position={[hill.x, hill.y, hill.z]} scale={[1.8, 0.75, 1]}>
              <sphereGeometry args={[hill.radius, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshToonMaterial color={hill.shade} />
            </mesh>
          ))}
        </group>
      ))}

      {[SCROLL_WINDOW_LEAD, SCROLL_WINDOW_LEAD - CLOUD_SPAN].map((offset, layerIndex) => (
        <group
          key={`cloud-layer-${layerIndex}`}
          position={[0, 0, offset]}
          ref={(node) => {
            if (node) {
              cloudLayerRefs.current[layerIndex] = node;
            }
          }}
        >
          {cloudTiles.map((cloud, index) => (
            <group key={`cloud-${layerIndex}-${index}`} position={[cloud.x, cloud.y, cloud.z]}>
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
      ))}

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.12, -36]} receiveShadow>
        <planeGeometry args={[220, 300]} />
        <meshToonMaterial color="#58994a" />
      </mesh>

      {[SCROLL_WINDOW_LEAD, SCROLL_WINDOW_LEAD - LAND_SPAN].map((offset, layerIndex) => (
        <group
          key={`ground-layer-${layerIndex}`}
          position={[0, 0, offset]}
          ref={(node) => {
            if (node) {
              groundLayerRefs.current[layerIndex] = node;
            }
          }}
        >
          {terrainMounds.map((mound, index) => (
            <mesh
              key={`mound-${layerIndex}-${index}`}
              position={[mound.x, -2.35 + terrainOffset(mound.x, mound.z), mound.z]}
              scale={[1.6, mound.lift, 1]}
            >
              <sphereGeometry args={[mound.radius, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshToonMaterial color={mound.shade} />
            </mesh>
          ))}
          {groundPatches.map((patch, index) => (
            <mesh
              key={`patch-${layerIndex}-${index}`}
              position={[patch.x, -1.9 + terrainOffset(patch.x, patch.z), patch.z]}
              scale={[1.45, patch.height, 1]}
            >
              <cylinderGeometry args={[patch.radius, patch.radius * 0.92, 0.34, 6]} />
              <meshToonMaterial color={patch.shade} />
            </mesh>
          ))}
          {flowerPatches.map((flower, index) => (
            <group
              key={`flower-${layerIndex}-${index}`}
              position={[flower.x, -1.95 + terrainOffset(flower.x, flower.z), flower.z]}
            >
              <mesh position={[0, flower.stemHeight * 0.5, 0]}>
                <cylinderGeometry args={[0.04, 0.055, flower.stemHeight, 5]} />
                <meshToonMaterial color="#3f8a39" />
              </mesh>
              <mesh position={[0, flower.stemHeight + flower.bloomSize * 0.65, 0]}>
                <icosahedronGeometry args={[flower.bloomSize, 0]} />
                <meshToonMaterial color={flower.bloomColor} />
              </mesh>
            </group>
          ))}
          {mushroomPatches.map((item, index) => (
            <group
              key={`mushroom-${layerIndex}-${index}`}
              position={[item.x, -1.98 + terrainOffset(item.x, item.z), item.z]}
            >
              <mesh position={[0, item.stemHeight * 0.5, 0]}>
                <cylinderGeometry args={[0.035, 0.045, item.stemHeight, 6]} />
                <meshToonMaterial color="#f5e9d0" />
              </mesh>
              <mesh position={[0, item.stemHeight + item.capSize * 0.35, 0]}>
                <sphereGeometry args={[item.capSize, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2]} />
                <meshToonMaterial color={item.capColor} />
              </mesh>
            </group>
          ))}
          {crystalPatches.map((item, index) => (
            <group
              key={`crystal-${layerIndex}-${index}`}
              position={[item.x, -1.98 + terrainOffset(item.x, item.z), item.z]}
            >
              <mesh rotation={[0, (index % 7) * 0.22, 0]}>
                <octahedronGeometry args={[item.size, 0]} />
                <meshToonMaterial color={item.hue} emissive={item.hue} emissiveIntensity={0.18} />
              </mesh>
            </group>
          ))}
          {shrubPatches.map((item, index) => (
            <group
              key={`shrub-${layerIndex}-${index}`}
              position={[item.x, -1.95 + terrainOffset(item.x, item.z), item.z]}
            >
              <mesh scale={[1.3, 0.85, 1]}>
                <dodecahedronGeometry args={[item.size, 0]} />
                <meshToonMaterial color={item.hue} />
              </mesh>
            </group>
          ))}
          {runeStonePatches.map((item, index) => (
            <group
              key={`rune-${layerIndex}-${index}`}
              position={[item.x, -1.96 + terrainOffset(item.x, item.z), item.z]}
              rotation={[0, item.tilt, 0]}
            >
              <mesh position={[0, item.height * 0.5, 0]}>
                <boxGeometry args={[0.25, item.height, 0.18]} />
                <meshToonMaterial color="#8494ad" />
              </mesh>
              <mesh position={[0, item.height * 0.52, 0.1]}>
                <boxGeometry args={[0.07, item.height * 0.58, 0.03]} />
                <meshToonMaterial color="#b5d8ff" emissive="#9bc7ff" emissiveIntensity={0.3} />
              </mesh>
            </group>
          ))}
          {lanternPatches.map((item, index) => (
            <group
              key={`lantern-${layerIndex}-${index}`}
              position={[item.x, -1.98 + terrainOffset(item.x, item.z), item.z]}
            >
              <mesh position={[0, item.postHeight * 0.5, 0]}>
                <cylinderGeometry args={[0.03, 0.04, item.postHeight, 5]} />
                <meshToonMaterial color="#6f583e" />
              </mesh>
              <mesh position={[0, item.postHeight + 0.08, 0]}>
                <icosahedronGeometry args={[0.11, 0]} />
                <meshToonMaterial color={item.glow} emissive={item.glow} emissiveIntensity={0.26} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </>
  );
}
