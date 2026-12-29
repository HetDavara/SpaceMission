import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Subtle glowing holographic landing zone pad on the ground so the user
 * can visually spot the designated spacecraft arrival & boarding area.
 */
export function LandingPadBeacon({ position = [-16.5, 0.02, 22.5] }) {
  const ringRef = useRef();

  useFrame((state) => {
    if (ringRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 2.5) * 0.04;
      ringRef.current.scale.set(s, s, 1);
    }
  });

  return (
    <group position={[position[0], 0.03, position[2]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[3.4, 36]} />
        <meshStandardMaterial color="#0f172a" metalness={0.6} roughness={0.4} transparent opacity={0.55} />
      </mesh>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[3.05, 3.35, 36]} />
        <meshBasicMaterial color="#38bdf8" transparent opacity={0.7} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[1.6, 1.72, 36]} />
        <meshBasicMaterial color="#7dd3fc" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
