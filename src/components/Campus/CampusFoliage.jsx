import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Tall slender Royal Palm tree with characteristic red-and-white painted base bands
 * matching the BVM campus reference photograph.
 */
function RoyalPalm({ position, scale = 1, lean = 0.025 }) {
  const fronds = useMemo(() => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], []);

  return (
    <group position={position} scale={scale}>
      {/* Red & White Painted Trunk Base (Matching Photo) */}
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.21, 0.24, 0.9, 12]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.75} />
      </mesh>
      <mesh position={[0, 1.05, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.21, 0.32, 12]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.7} />
      </mesh>

      {/* Tall Slender Grey-White Royal Palm Trunk */}
      {[0, 1, 2, 3, 4, 5].map((seg) => (
        <mesh
          key={seg}
          position={[seg * lean * 0.4, 1.8 + seg * 1.28, 0]}
          rotation={[0, 0, -lean * seg]}
          castShadow
        >
          <cylinderGeometry args={[0.17 - seg * 0.012, 0.2 - seg * 0.012, 1.32, 10]} />
          <meshStandardMaterial color="#d6d3d1" roughness={0.88} />
        </mesh>
      ))}

      {/* Crownshaft & Lush Radiating Fronds */}
      <group position={[5 * lean * 0.4, 8.9, 0]}>
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.15, 0.17, 0.9, 10]} />
          <meshStandardMaterial color="#2f6f3e" roughness={0.75} />
        </mesh>
        {fronds.map((i) => {
          const angle = (i / fronds.length) * Math.PI * 2;
          const tilt = i % 2 === 0 ? -0.38 : -0.6;
          return (
            <group key={i} position={[0, 0.65, 0]} rotation={[0, angle, 0]}>
              <mesh position={[1.15, 0.16, 0]} rotation={[0, 0, tilt]} castShadow>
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

function ShortFanPalm({ position }) {
  const fronds = useMemo(() => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], []);
  return (
    <group position={position}>
      <mesh position={[0, 0.7, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.22, 1.4, 10]} />
        <meshStandardMaterial color="#57534e" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.18, 0]} receiveShadow>
        <cylinderGeometry args={[1.1, 1.2, 0.36, 16]} />
        <meshStandardMaterial color="#1f5e2e" roughness={0.9} />
      </mesh>
      <group position={[0, 1.5, 0]}>
        {fronds.map((i) => {
          const ang = (i / fronds.length) * Math.PI * 2;
          const elev = i % 2 === 0 ? -0.35 : -0.75;
          return (
            <group key={i} rotation={[0, ang, 0]}>
              <mesh position={[0.75, 0.45, 0]} rotation={[0, 0, elev]} castShadow>
                <coneGeometry args={[0.28, 1.65, 5]} rotation={[0, 0, Math.PI / 2]} />
                <meshStandardMaterial color="#2d6a3e" roughness={0.78} />
              </mesh>
            </group>
          );
        })}
      </group>
    </group>
  );
}

/**
 * BVM campus lawns, overhead Photo 2 walkway & hedged fountain lawn layout,
 * foreground fan palm (Photos 3 & 4), and red-white banded royal palms.
 */
export function CampusFoliage() {
  const { grassTex, pathTex } = useMemo(() => {
    const gCanvas = document.createElement('canvas');
    gCanvas.width = 256;
    gCanvas.height = 256;
    const gCtx = gCanvas.getContext('2d');
    gCtx.fillStyle = '#3a7d38';
    gCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      gCtx.fillStyle = Math.random() > 0.5 ? 'rgba(34, 85, 32, 0.35)' : 'rgba(105, 168, 72, 0.25)';
      gCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 5);
    }
    const gTex = new THREE.CanvasTexture(gCanvas);
    gTex.wrapS = THREE.RepeatWrapping;
    gTex.wrapT = THREE.RepeatWrapping;
    gTex.repeat.set(22, 22);

    // Warm Terracotta-Brown Paved Campus Road Texture (Matching Photo)
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 256;
    pCanvas.height = 256;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = '#9c6652';
    pCtx.fillRect(0, 0, 256, 256);
    pCtx.strokeStyle = 'rgba(70, 38, 28, 0.22)';
    pCtx.lineWidth = 2;
    for (let x = 0; x < 256; x += 64) {
      for (let y = 0; y < 256; y += 64) {
        pCtx.strokeRect(x, y, 64, 64);
      }
    }
    const pTex = new THREE.CanvasTexture(pCanvas);
    pTex.wrapS = THREE.RepeatWrapping;
    pTex.wrapT = THREE.RepeatWrapping;
    pTex.repeat.set(6, 14);

    return { grassTex: gTex, pathTex: pTex };
  }, []);

  // Signature BVM Royal Palms: Photo 2 left walkway row + center framing + right cluster
  const palmPositions = [
    [-3.8, 0, 2.5],
    [3.8, 0, 2.5],
    [-11.2, 0, 3.0],
    [-11.2, 0, 9.5],
    [-11.2, 0, 16.0],
    [-11.2, 0, 22.5],
    [-21.5, 0, 7.0],
    [-23.5, 0, -2.5],
    [14.5, 0, 1.5],
    [18.0, 0, 4.5],
    [21.5, 0, 8.0],
    [23.5, 0, -2.5],
  ];

  // Photo 2 hedged rectangular lawn framing the circular fountain
  const hedgeBlocks = [
    { pos: [-5.2, 0.42, 8.5], size: [0.75, 0.84, 13.5] }, // Left hedge along walkway
    { pos: [6.8, 0.42, 8.5], size: [0.75, 0.84, 13.5] },  // Right hedge
    { pos: [0.8, 0.42, 2.0], size: [12.5, 0.84, 0.75] },  // Back hedge near building
    { pos: [0.8, 0.42, 15.0], size: [12.5, 0.84, 0.75] }, // Front hedge
    { pos: [-15.5, 0.42, 4.5], size: [9.0, 0.84, 0.75] },
    { pos: [15.5, 0.42, 4.5], size: [9.0, 0.84, 0.75] },
  ];

  return (
    <group>
      {/* Lush Green Campus Lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 6]} receiveShadow>
        <planeGeometry args={[150, 150]} />
        <meshStandardMaterial
          map={grassTex}
          bumpMap={grassTex}
          bumpScale={0.07}
          roughness={0.94}
        />
      </mesh>

      {/* Photo 2 Left Straight Paved Walkway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-7.8, 0.012, 13]} receiveShadow>
        <planeGeometry args={[4.2, 30]} />
        <meshStandardMaterial map={pathTex} roughness={0.86} />
      </mesh>

      {/* Photo 2 Right Paved Pathway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[9.4, 0.012, 11]} receiveShadow>
        <planeGeometry args={[3.6, 26]} />
        <meshStandardMaterial map={pathTex} roughness={0.86} />
      </mesh>

      {/* Circular Paved Plaza Ring Around Fountain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 8.5]} receiveShadow>
        <ringGeometry args={[5.05, 6.8, 48]} />
        <meshStandardMaterial map={pathTex} roughness={0.86} />
      </mesh>

      {/* Sweeping Building-Front Driveway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0.6]} receiveShadow>
        <planeGeometry args={[56, 4.2]} />
        <meshStandardMaterial map={pathTex} roughness={0.86} />
      </mesh>

      {/* Trimmed Hedges */}
      {hedgeBlocks.map((h, i) => (
        <mesh key={i} position={h.pos} castShadow receiveShadow>
          <boxGeometry args={h.size} />
          <meshStandardMaterial color="#1f5c2e" roughness={0.9} />
        </mesh>
      ))}

      {/* Tall Royal Palm Trees */}
      {palmPositions.map((pos, idx) => (
        <RoyalPalm
          key={idx}
          position={pos}
          scale={0.95 + (idx % 3) * 0.1}
          lean={idx % 2 === 0 ? 0.024 : -0.024}
        />
      ))}
    </group>
  );
}
