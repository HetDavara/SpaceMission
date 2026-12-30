import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Exact BVM Circular Fountain Plaza matching the reference photograph:
 * emerald-green base band, terracotta-red outer wall, cream top rim,
 * perimeter green shrub ring, water basin, rounded stone dome pedestal,
 * and golden-stone standing central statue.
 */
export function FountainPlaza({ position = [0, 0, 8.5] }) {
  const sprayRef = useRef();

  useFrame((state) => {
    if (sprayRef.current) {
      const s = 0.88 + Math.sin(state.clock.elapsedTime * 5) * 0.14;
      sprayRef.current.scale.set(1, s, 1);
    }
  });

  return (
    <group position={position}>
      {/* Outer Lush Green Shrub / Flowerbed Ring */}
      <mesh position={[0, 0.16, 0]} receiveShadow>
        <cylinderGeometry args={[4.95, 5.1, 0.32, 40]} />
        <meshStandardMaterial color="#1f5e32" roughness={0.92} />
      </mesh>

      {/* Emerald-Green Lower Fountain Base Band (Photo) */}
      <mesh position={[0, 0.24, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.48, 4.56, 0.44, 40]} />
        <meshStandardMaterial color="#059669" roughness={0.65} />
      </mesh>

      {/* Terracotta-Red Main Fountain Wall (Photo) */}
      <mesh position={[0, 0.62, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.42, 4.46, 0.42, 40]} />
        <meshStandardMaterial color="#9e2a2b" roughness={0.68} />
      </mesh>

      {/* Cream Stone Top Coping Rim */}
      <mesh position={[0, 0.86, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.48, 4.48, 0.1, 40]} />
        <meshStandardMaterial color="#e6d5b8" roughness={0.72} />
      </mesh>

      {/* Light-Blue Tiled Inner Basin Wall & Spray Pipe Ring (Photo 1) */}
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[4.26, 4.26, 0.32, 40, 1, true]} />
        <meshStandardMaterial color="#5fa8d3" roughness={0.4} side={2} />
      </mesh>
      <mesh position={[0, 0.75, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.85, 0.045, 8, 36]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.3} />
      </mesh>

      {/* Fountain Water Basin */}
      <mesh position={[0, 0.72, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[4.15, 40]} />
        <meshStandardMaterial color="#0c4a6e" metalness={0.35} roughness={0.14} transparent opacity={0.88} />
      </mesh>

      {/* Inner Rounded Cream Dome Pedestal (Photo) */}
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <sphereGeometry args={[1.05, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
        <meshStandardMaterial color="#e7d7b9" roughness={0.7} />
      </mesh>

      {/* Central Golden-Stone Heritage Statue */}
      <group position={[0, 1.78, 0]}>
        <mesh position={[0, 0.52, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.36, 1.05, 16]} />
          <meshStandardMaterial color="#d4b475" metalness={0.32} roughness={0.48} />
        </mesh>
        <mesh position={[0, 1.2, 0]} castShadow>
          <cylinderGeometry args={[0.29, 0.25, 0.58, 16]} />
          <meshStandardMaterial color="#d4b475" metalness={0.32} roughness={0.48} />
        </mesh>
        <mesh position={[0, 1.66, 0]} castShadow>
          <sphereGeometry args={[0.17, 16, 16]} />
          <meshStandardMaterial color="#d4b475" metalness={0.32} roughness={0.48} />
        </mesh>
      </group>

      {/* Water Fountain Jets */}
      <group ref={sprayRef} position={[0, 0.74, 0]}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const ang = (i / 8) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(ang) * 2.4, 0.36, Math.sin(ang) * 2.4]}
              rotation={[Math.sin(ang) * 0.25, 0, -Math.cos(ang) * 0.25]}
            >
              <coneGeometry args={[0.08, 0.85, 8]} />
              <meshBasicMaterial color="#bae6fd" transparent opacity={0.5} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
