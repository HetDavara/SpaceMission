import React from 'react';
import { Environment, Lightformer, Sky } from '@react-three/drei';
import { BVMBuilding } from '../components/Campus/BVMBuilding';
import { CampusFoliage } from '../components/Campus/CampusFoliage';
import { FountainPlaza } from '../components/Campus/FountainPlaza';

export const BVMScene = React.memo(function BVMScene() {
  return (
    <group>
      <color attach="background" args={['#b8dcff']} />
      <fog attach="fog" args={['#cce6ff', 52, 140]} />

      <Sky distance={450000} sunPosition={[35, 28, 25]} inclination={0.48} azimuth={0.25} />

      {/* Procedural PBR Environment Reflections (Zero network fetch) */}
      <Environment resolution={256}>
        <Lightformer intensity={2.2} position={[0, 10, 0]} scale={[20, 20, 1]} rotation={[Math.PI / 2, 0, 0]} color="#e0f2fe" />
        <Lightformer intensity={1.4} position={[12, 6, 12]} scale={[10, 6, 1]} color="#fef3c7" />
        <Lightformer intensity={0.8} position={[-12, 4, -10]} scale={[10, 6, 1]} color="#93c5fd" />
      </Environment>

      <ambientLight intensity={0.6} color="#fff7ed" />
      <hemisphereLight args={['#bae6fd', '#3f6212', 0.6]} />
      <directionalLight
        position={[26, 38, 24]}
        intensity={1.75}
        color="#fffbeb"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-near={1}
        shadow-camera-far={105}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={35}
        shadow-camera-bottom={-35}
        shadow-bias={-0.0005}
      />

      <BVMBuilding />
      <CampusFoliage />
      <FountainPlaza position={[0, 0, 8.5]} />
    </group>
  );
});
