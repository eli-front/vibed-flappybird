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

  return (
    <>
      <color attach="background" args={['#8fd3ff']} />
      <fog attach="fog" args={['#8fd3ff', 10, 100]} />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, -24]} receiveShadow>
        <planeGeometry args={[30, 220]} />
        <meshStandardMaterial color="#7ecf66" />
      </mesh>

      {starPositions.map((star, index) => (
        <mesh key={index} position={[star.x, star.y, star.z]}>
          <sphereGeometry args={[0.04, 8, 8]} />
          <meshStandardMaterial color="#f2fbff" emissive="#f2fbff" emissiveIntensity={0.2} />
        </mesh>
      ))}
    </>
  );
}
