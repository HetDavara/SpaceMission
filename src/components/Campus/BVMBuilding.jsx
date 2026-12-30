import React, { useMemo } from 'react';
import * as THREE from 'three';
import { createBeveledBox, getBVMTextures } from './bvmTextures';

/**
 * Modular beveled Window Assembly with recessed dark-wood mullions,
 * reflective glass, and chamfered stone sill.
 */
function WindowAssembly({ position, frameGeo, sillGeo, glassMat, trimMat, mullionMat }) {
  return (
    <group position={position}>
      <mesh geometry={frameGeo} material={trimMat} castShadow />
      <mesh position={[0, 0, 0.065]} material={glassMat}>
        <boxGeometry args={[1.14, 1.88, 0.04]} />
      </mesh>
      {/* Mullion Crossbars */}
      <mesh position={[0, 0, 0.095]} material={mullionMat}>
        <boxGeometry args={[0.045, 1.88, 0.025]} />
      </mesh>
      <mesh position={[0, 0.18, 0.095]} material={mullionMat}>
        <boxGeometry args={[1.14, 0.045, 0.025]} />
      </mesh>
      <mesh position={[0, -0.35, 0.095]} material={mullionMat}>
        <boxGeometry args={[1.14, 0.045, 0.025]} />
      </mesh>
      <mesh geometry={sillGeo} position={[0, -1.08, 0.08]} material={trimMat} castShadow />
    </group>
  );
}

/**
 * Photorealistic modular 3D reconstruction of Birla Vishvakarma Mahavidyalaya (BVM)
 * Main Building using beveled ExtrudeGeometry modules, multi-map PBR textures,
 * reflective glass windows, ground contact AO, and square Clock Tower.
 */
export function BVMBuilding() {
  const tex = useMemo(() => getBVMTextures(), []);

  const geos = useMemo(() => {
    return {
      plinth: createBeveledBox(54, 0.44, 13.5, 0.04),
      mainBody: createBeveledBox(52, 7.4, 9.2, 0.06),
      cornice: createBeveledBox(52.6, 0.36, 9.6, 0.04),
      parapet: createBeveledBox(52.2, 0.32, 9.3, 0.03),
      pilaster: createBeveledBox(0.34, 7.4, 0.2, 0.025),
      winFrame: createBeveledBox(1.38, 2.15, 0.14, 0.02),
      winSill: createBeveledBox(1.52, 0.12, 0.22, 0.02),
      porticoCanopy: createBeveledBox(8.2, 0.42, 3.2, 0.04),
      porticoCol: createBeveledBox(0.44, 3.9, 0.44, 0.03),
      towerShaft: createBeveledBox(6.8, 5.2, 5.2, 0.05),
      towerCornice: createBeveledBox(7.25, 0.36, 5.65, 0.04),
    };
  }, []);

  const mats = useMemo(() => {
    return {
      wall: new THREE.MeshStandardMaterial({
        map: tex.wall.map,
        roughnessMap: tex.wall.roughnessMap,
        bumpMap: tex.wall.roughnessMap,
        bumpScale: 0.03,
        roughness: 0.85,
      }),
      trim: new THREE.MeshStandardMaterial({
        color: '#e6cf9e',
        roughnessMap: tex.wall.roughnessMap,
        roughness: 0.76,
      }),
      stone: new THREE.MeshStandardMaterial({
        map: tex.stone.map,
        roughnessMap: tex.stone.roughnessMap,
        bumpMap: tex.stone.roughnessMap,
        bumpScale: 0.03,
        roughness: 0.88,
      }),
      glass: new THREE.MeshPhysicalMaterial({
        color: '#1e293b',
        metalness: 0.12,
        roughness: 0.22,
        clearcoat: 0.35,
        clearcoatRoughness: 0.2,
        envMapIntensity: 0.55,
      }),
      mullion: new THREE.MeshStandardMaterial({
        color: '#3a261c',
        roughness: 0.65,
      }),
    };
  }, [tex]);

  const wingBays = [
    -23.5, -21.2, -18.9, -16.6, -14.3, -12.0, -9.7, -7.4, -5.1,
    5.1, 7.4, 9.7, 12.0, 14.3, 16.6, 18.9, 21.2, 23.5,
  ];

  return (
    <group position={[0, 0, -10]}>
      {/* Ground Contact Ambient Occlusion Shadow Strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, 0.2]}>
        <planeGeometry args={[55, 14.6]} />
        <meshBasicMaterial color="#090d16" transparent opacity={0.22} />
      </mesh>

      {/* Beveled Sandstone Ground Plinth */}
      <mesh geometry={geos.plinth} position={[0, 0.22, 0]} material={mats.stone} receiveShadow />

      {/* Main Long Two-Story Cream Facade */}
      <mesh
        geometry={geos.mainBody}
        position={[0, 4.1, -1.2]}
        material={mats.wall}
        castShadow
        receiveShadow
      />

      {/* Mid-Floor Horizontal Cream Band */}
      <mesh position={[0, 4.15, 3.44]} material={mats.trim} castShadow>
        <boxGeometry args={[52.3, 0.34, 0.22]} />
      </mesh>

      {/* Flat Stepped Roof Cornice & Parapet */}
      <mesh geometry={geos.cornice} position={[0, 7.95, -1.2]} material={mats.trim} castShadow />
      <mesh geometry={geos.parapet} position={[0, 8.28, -1.2]} material={mats.wall} castShadow />

      {/* Modular Rhythmic Pilasters & Window Assemblies */}
      {wingBays.map((x, i) => (
        <group key={i}>
          <mesh
            geometry={geos.pilaster}
            position={[x - 1.15, 4.15, 3.44]}
            material={mats.trim}
            castShadow
          />
          {[2.25, 5.85].map((y, fIdx) => (
            <WindowAssembly
              key={fIdx}
              position={[x, y, 3.42]}
              frameGeo={geos.winFrame}
              sillGeo={geos.winSill}
              glassMat={mats.glass}
              trimMat={mats.trim}
              mullionMat={mats.mullion}
            />
          ))}
        </group>
      ))}

      {/* Central Entrance Portico */}
      <group position={[0, 0, 4.2]}>
        {[0, 1, 2].map((step) => (
          <mesh
            key={step}
            position={[0, 0.12 + step * 0.14, 1.75 - step * 0.45]}
            material={mats.stone}
            receiveShadow
          >
            <boxGeometry args={[8.4 - step * 0.3, 0.14, 0.5]} />
          </mesh>
        ))}

        {/* Beveled Portico Canopy */}
        <mesh
          geometry={geos.porticoCanopy}
          position={[0, 4.25, 0.3]}
          material={mats.trim}
          castShadow
          receiveShadow
        />

        {/* Portico Balcony Railing */}
        <mesh position={[0, 4.65, 1.82]} material={mats.mullion}>
          <boxGeometry args={[7.8, 0.06, 0.06]} />
        </mesh>

        {/* Four Beveled Portico Columns */}
        {[-3.4, -1.35, 1.35, 3.4].map((px, idx) => (
          <mesh
            key={idx}
            geometry={geos.porticoCol}
            position={[px, 2.25, 1.45]}
            material={mats.wall}
            castShadow
            receiveShadow
          />
        ))}

        {/* Main Entrance Recessed Doors */}
        <mesh position={[0, 2.05, -0.75]} material={mats.mullion}>
          <boxGeometry args={[3.2, 3.4, 0.2]} />
        </mesh>

        {/* Full-Width BIRLA VISHVAKARMA MAHAVIDYALAYA Banner */}
        <mesh position={[0, 4.95, 1.72]} material={mats.trim}>
          <boxGeometry args={[8.0, 1.15, 0.2]} />
        </mesh>
        <mesh position={[0, 4.95, 1.84]}>
          <planeGeometry args={[7.7, 0.98]} />
          <meshStandardMaterial map={tex.bannerMap} roughness={0.38} />
        </mesh>

        {/* Sculpted Circular BVM Gear/Wheel Emblem Crest */}
        <group position={[0, 6.25, 1.92]}>
          <mesh material={mats.trim} castShadow>
            <torusGeometry args={[0.72, 0.09, 12, 28]} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.42, 0.06, 10, 22]} />
            <meshStandardMaterial color="#d4af37" metalness={0.6} roughness={0.32} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]} material={mats.trim}>
            <boxGeometry args={[1.35, 0.06, 0.05]} />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]} material={mats.trim}>
            <boxGeometry args={[1.35, 0.06, 0.05]} />
          </mesh>
        </group>
      </group>

      {/* Iconic Central Square Flat-Topped Clock Tower */}
      <group position={[0, 8.4, 1.15]}>
        <mesh
          geometry={geos.towerShaft}
          position={[0, 2.6, 0]}
          material={mats.wall}
          castShadow
          receiveShadow
        />

        {/* Dark Vertical Louvered Center Panel */}
        <mesh position={[0, 2.55, 2.62]} material={mats.mullion}>
          <boxGeometry args={[1.95, 4.6, 0.12]} />
        </mesh>

        {/* Round White Clock Faces */}
        <mesh position={[0, 3.4, 2.7]}>
          <circleGeometry args={[1.05, 32]} />
          <meshStandardMaterial map={tex.clockMap} roughness={0.32} />
        </mesh>
        <mesh position={[0, 3.4, -2.62]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[1.05, 32]} />
          <meshStandardMaterial map={tex.clockMap} roughness={0.32} />
        </mesh>

        {/* Beveled Square Top Cornice + Dentil Blocks */}
        <mesh geometry={geos.towerCornice} position={[0, 5.32, 0]} material={mats.trim} castShadow />
        {[-3.1, -2.5, -1.9, -1.3, -0.7, -0.1, 0.5, 1.1, 1.7, 2.3, 2.9].map((dx, i) => (
          <mesh key={i} position={[dx, 5.02, 2.7]}>
            <boxGeometry args={[0.26, 0.28, 0.24]} />
            <meshStandardMaterial color="#f5f5f4" roughness={0.7} />
          </mesh>
        ))}

        {/* Rooftop Flagpole */}
        <mesh position={[0, 6.8, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 2.8, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.85} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
}
