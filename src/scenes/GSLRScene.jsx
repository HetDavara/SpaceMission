import React from 'react';
import { Stars } from '@react-three/drei';
import { GSLREnvironment } from '../components/EventEnvironment/GSLREnvironment';

export const GSLRScene = React.memo(function GSLRScene() {
  return (
    <group>
      <color attach="background" args={['#040612']} />
      <fog attach="fog" args={['#060918', 26, 85]} />

      <Stars radius={90} depth={45} count={2000} factor={2.8} saturation={0.6} fade speed={0.8} />

      <ambientLight intensity={0.35} color="#cbd5e1" />
      <hemisphereLight args={['#1e1b4b', '#020617', 0.5]} />
      <directionalLight
        position={[0, 24, 18]}
        intensity={0.9}
        color="#e0f2fe"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />

      <GSLREnvironment />
    </group>
  );
});
