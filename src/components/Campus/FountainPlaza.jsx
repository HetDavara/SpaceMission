import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

/**
 * Circular landscaped fountain & central heritage statue in front of BVM Main Building.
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
      {/* Outer Landscaped Curb */}
      <mesh position={[0, 0.16, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.5, 4.7, 0.32, 36]} />
        <meshStandardMaterial color="#dfd6c7" roughness={0.82} />
      </mesh>

      {/* Flowerbed Ring */}
      <mesh position={[0, 0.25, 0]} receiveShadow>
        <cylinderGeometry args={[4.15, 4.15, 0.2, 36]} />
        <meshStandardMaterial color="#2b6e3f" roughness={0.9} />
      </mesh>

      {/* Fountain Water Basin */}
      <mesh position={[0, 0.42, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.25, 3.4, 0.42, 36]} />
        <meshStandardMaterial color="#d6cab3" roughness={0.75} />
      </mesh>
      <mesh position={[0, 0.56, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[3.05, 36]} />
        <meshStandardMaterial color="#0ea5e9" metalness={0.35} roughness={0.12} transparent opacity={0.86} />
      </mesh>

      {/* Central Statue Pedestal */}
      <mesh position={[0, 1.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.74, 0.94, 1.65, 16]} />
        <meshStandardMaterial color="#e5dccb" roughness={0.7} />
      </mesh>

      {/* Sculpted Central Statue (Bronze Heritage Figure) */}
      <group position={[0, 2.22, 0]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.42, 0.95, 14]} />
          <meshStandardMaterial color="#6b4f35" metalness={0.6} roughness={0.36} />
        </mesh>
        <mesh position={[0, 1.12, 0]} castShadow>
          <cylinderGeometry args={[0.3, 0.26, 0.58, 14]} />
          <meshStandardMaterial color="#6b4f35" metalness={0.6} roughness={0.36} />
        </mesh>
        <mesh position={[0, 1.58, 0]} castShadow>
          <sphereGeometry args={[0.18, 16, 16]} />
          <meshStandardMaterial color="#6b4f35" metalness={0.6} roughness={0.36} />
        </mesh>
      </group>

      {/* Animated Water Fountain Jets */}
      <group ref={sprayRef} position={[0, 0.6, 0]}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const ang = (i / 8) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(ang) * 1.9, 0.42, Math.sin(ang) * 1.9]}
              rotation={[Math.sin(ang) * 0.25, 0, -Math.cos(ang) * 0.25]}
            >
              <coneGeometry args={[0.08, 0.95, 8]} />
              <meshBasicMaterial color="#bae6fd" transparent opacity={0.55} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}
