import React, { useMemo } from 'react';
import * as THREE from 'three';

function PalmTree({ position, scale = 1, lean = 0.04 }) {
  const fronds = useMemo(() => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], []);

  return (
    <group position={position} scale={scale}>
      {[0, 1, 2, 3, 4, 5, 6].map((seg) => (
        <mesh
          key={seg}
          position={[seg * lean * 0.48, 0.65 + seg * 1.18, 0]}
          rotation={[0, 0, -lean * seg]}
          castShadow
        >
          <cylinderGeometry args={[0.19 - seg * 0.014, 0.24 - seg * 0.014, 1.24, 10]} />
          <meshStandardMaterial color="#6d4c3d" roughness={0.92} />
        </mesh>
      ))}
      <group position={[6 * lean * 0.48, 8.2, 0]}>
        {fronds.map((i) => {
          const angle = (i / fronds.length) * Math.PI * 2;
          const tilt = i % 2 === 0 ? -0.42 : -0.62;
          return (
            <group key={i} rotation={[0, angle, 0]}>
              <mesh position={[1.15, 0.18, 0]} rotation={[0, 0, tilt]} castShadow>
                <coneGeometry args={[0.26, 2.35, 6]} rotation={[0, 0, Math.PI / 2]} />
                <meshStandardMaterial color={i % 2 === 0 ? '#2b6a3c' : '#357a47'} roughness={0.76} />
              </mesh>
              <mesh position={[2.25, -0.45, 0]} rotation={[0, 0, tilt - 0.52]} castShadow>
                <coneGeometry args={[0.2, 1.35, 6]} rotation={[0, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#3f8f54" roughness={0.78} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

function CampusLamp({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.11, 3.6, 10]} />
        <meshStandardMaterial color="#1e293b" metalness={0.75} roughness={0.35} />
      </mesh>
      <mesh position={[0, 3.65, 0]}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={0.6} />
      </mesh>
    </group>
  );
}

/**
 * Textured BVM campus lawns, paved stone avenues, trimmed hedges, lamp posts, and palm trees.
 * Leaves the southwest landing zone [-16.5, 0, 22.5] completely open and unobstructed.
 */
export function CampusFoliage() {
  const { grassTex, pathTex } = useMemo(() => {
    const gCanvas = document.createElement('canvas');
    gCanvas.width = 256;
    gCanvas.height = 256;
    const gCtx = gCanvas.getContext('2d');
    gCtx.fillStyle = '#367541';
    gCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      gCtx.fillStyle = Math.random() > 0.5 ? 'rgba(34, 85, 42, 0.35)' : 'rgba(92, 158, 78, 0.25)';
      gCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 5);
    }
    const gTex = new THREE.CanvasTexture(gCanvas);
    gTex.wrapS = THREE.RepeatWrapping;
    gTex.wrapT = THREE.RepeatWrapping;
    gTex.repeat.set(22, 22);

    const pCanvas = document.createElement('canvas');
    pCanvas.width = 256;
    pCanvas.height = 256;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = '#d6ccbc';
    pCtx.fillRect(0, 0, 256, 256);
    pCtx.strokeStyle = 'rgba(120, 110, 95, 0.22)';
    pCtx.lineWidth = 2;
    for (let x = 0; x < 256; x += 64) {
      for (let y = 0; y < 256; y += 64) {
        pCtx.strokeRect(x, y, 64, 64);
      }
    }
    const pTex = new THREE.CanvasTexture(pCanvas);
    pTex.wrapS = THREE.RepeatWrapping;
    pTex.wrapT = THREE.RepeatWrapping;
    pTex.repeat.set(4, 14);

    return { grassTex: gTex, pathTex: pTex };
  }, []);

  // Kept clear of southwest landing pad [-16.5, 22.5]
  const palmPositions = [
    [-10.5, 0, 2.5],
    [-10.5, 0, 10.5],
    [10.5, 0, 2.5],
    [10.5, 0, 10.5],
    [10.5, 0, 18.5],
    [10.5, 0, 26.5],
    [-23.5, 0, -3],
    [23.5, 0, -3],
    [-25, 0, 9],
    [24, 0, 9],
  ];

  const hedgeBlocks = [
    { pos: [-7.5, 0.45, 2.5], size: [4.6, 0.9, 0.85] },
    { pos: [7.5, 0.45, 2.5], size: [4.6, 0.9, 0.85] },
    { pos: [14.5, 0.45, 14.5], size: [10, 0.9, 0.85] },
    { pos: [-7.3, 0.45, 19], size: [0.85, 0.9, 9] },
    { pos: [7.3, 0.45, 20], size: [0.85, 0.9, 11] },
  ];

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 6]} receiveShadow>
        <planeGeometry args={[150, 150]} />
        <meshStandardMaterial
          map={grassTex}
          bumpMap={grassTex}
          bumpScale={0.08}
          roughness={0.94}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 16]} receiveShadow>
        <planeGeometry args={[13.2, 42]} />
        <meshStandardMaterial
          map={pathTex}
          bumpMap={pathTex}
          bumpScale={0.03}
          roughness={0.86}
        />
      </mesh>

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.6]} receiveShadow>
        <planeGeometry args={[48, 5.4]} />
        <meshStandardMaterial
          map={pathTex}
          bumpMap={pathTex}
          bumpScale={0.03}
          roughness={0.86}
        />
      </mesh>

      {hedgeBlocks.map((h, i) => (
        <mesh key={i} position={h.pos} castShadow receiveShadow>
          <boxGeometry args={h.size} />
          <meshStandardMaterial color="#215730" roughness={0.9} />
        </mesh>
      ))}

      {[-7.2, 7.2].map((x) =>
        [4, 13, 22].map((z) => <CampusLamp key={`${x}_${z}`} position={[x, 0, z]} />)
      )}

      {palmPositions.map((pos, idx) => (
        <PalmTree
          key={idx}
          position={pos}
          scale={0.92 + (idx % 3) * 0.1}
          lean={idx % 2 === 0 ? 0.032 : -0.032}
        />
      ))}
    </group>
  );
}
