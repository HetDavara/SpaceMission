import React from 'react';
import { Stars } from '@react-three/drei';
import { GarbaEnvironment } from '../components/EventEnvironment/GarbaEnvironment';

export const GarbaScene = React.memo(function GarbaScene() {
  return (
    <group>
      <color attach="background" args={['#050714']} />
      <fog attach="fog" args={['#080c1c', 28, 88]} />

      <Stars radius={90} depth={45} count={2500} factor={3.2} saturation={0.4} fade speed={0.6} />

      <ambientLight intensity={0.38} color="#fde68a" />
      <hemisphereLight args={['#312e81', '#0f172a', 0.45]} />
      <directionalLight
        position={[14, 24, 16]}
        intensity={0.75}
        color="#fbbf24"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      <GarbaEnvironment />
    </group>
  );
});
