import React from 'react';
import { Environment, Lightformer, Sky } from '@react-three/drei';
import { BVMBuilding } from '../components/Campus/BVMBuilding';
import { CampusFoliage } from '../components/Campus/CampusFoliage';
import { CampusProps } from '../components/Campus/CampusProps';
import { FountainPlaza } from '../components/Campus/FountainPlaza';
import { CampusStudents } from '../components/Campus/CampusStudents';
import { PhotoDisplayBoard } from '../components/EventEnvironment/PhotoDisplayBoard';
import { getEventPhotos } from '../utils/eventGallery';

export const BVMScene = React.memo(function BVMScene() {
  const photos = getEventPhotos('bvm');
  return (
    <group>
      <color attach="background" args={['#1e6be6']} />
      <fog attach="fog" args={['#8bcdf9', 64, 165]} />

      <Sky
        distance={450000}
        sunPosition={[35, 38, 25]}
        turbidity={1.8}
        rayleigh={0.85}
        mieCoefficient={0.003}
        mieDirectionalG={0.82}
      />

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
        shadow-mapSize={[1024, 1024]}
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
      <CampusProps />
      <FountainPlaza position={[0, 0, 8.5]} />
      <CampusStudents />

      {photos.slice(0, 2).map((url, idx) => (
        <PhotoDisplayBoard
          key={idx}
          imageUrl={url}
          position={[idx === 0 ? -6.2 : 6.2, 1.8, 13.5]}
          rotation={[0, idx === 0 ? 0.35 : -0.35, 0]}
          accentColor="#38bdf8"
        />
      ))}
    </group>
  );
});
