import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Accurate 3D recreation of Birla Vishvakarma Mahavidyalaya (BVM) Main Building
 * matching the reference photograph: wide two-story cream facade, rhythmic vertical
 * pilasters & dark rectangular window bands, flat stepped cornice roofline,
 * central entrance portico with full college banner, and flat-topped square clock tower
 * with dark vertical louver panel, round clock face, and rooftop flagpole.
 */
export function BVMBuilding() {
  const { wallTexture, bannerTexture, clockTexture } = useMemo(() => {
    // Warm Cream Stucco / Sandstone Texture
    const wCanvas = document.createElement('canvas');
    wCanvas.width = 512;
    wCanvas.height = 512;
    const wCtx = wCanvas.getContext('2d');
    wCtx.fillStyle = '#eddab4';
    wCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3000; i++) {
      const alpha = Math.random() * 0.055;
      wCtx.fillStyle = Math.random() > 0.5 ? `rgba(145,110,65,${alpha})` : `rgba(255,250,235,${alpha})`;
      wCtx.fillRect(Math.random() * 512, Math.random() * 512, 4, 3);
    }
    const wTex = new THREE.CanvasTexture(wCanvas);
    wTex.wrapS = THREE.RepeatWrapping;
    wTex.wrapT = THREE.RepeatWrapping;
    wTex.repeat.set(8, 2);

    // Full College Name Banner Texture
    const eCanvas = document.createElement('canvas');
    eCanvas.width = 1280;
    eCanvas.height = 220;
    const eCtx = eCanvas.getContext('2d');
    eCtx.fillStyle = '#172554';
    eCtx.fillRect(0, 0, 1280, 220);
    eCtx.strokeStyle = '#d4af37';
    eCtx.lineWidth = 8;
    eCtx.strokeRect(10, 10, 1260, 200);
    eCtx.fillStyle = '#fef3c7';
    eCtx.font = 'bold 50px Georgia, serif';
    eCtx.textAlign = 'center';
    eCtx.textBaseline = 'middle';
    eCtx.fillText('BIRLA VISHVAKARMA MAHAVIDYALAYA', 640, 88);
    eCtx.fillStyle = '#fbbf24';
    eCtx.font = '600 24px sans-serif';
    eCtx.fillText('ENGINEERING COLLEGE • VALLABH VIDYANAGAR • EST. 1948', 640, 156);
    const eTex = new THREE.CanvasTexture(eCanvas);

    // Classic Round White Clock Face
    const cCanvas = document.createElement('canvas');
    cCanvas.width = 256;
    cCanvas.height = 256;
    const cCtx = cCanvas.getContext('2d');
    cCtx.fillStyle = '#fafaf9';
    cCtx.beginPath();
    cCtx.arc(128, 128, 118, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.strokeStyle = '#57534e';
    cCtx.lineWidth = 10;
    cCtx.stroke();
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      cCtx.save();
      cCtx.translate(128, 128);
      cCtx.rotate(ang);
      cCtx.fillStyle = '#1c1917';
      cCtx.fillRect(-3, -100, 6, 16);
      cCtx.restore();
    }
    cCtx.strokeStyle = '#1c1917';
    cCtx.lineWidth = 7;
    cCtx.lineCap = 'round';
    cCtx.beginPath();
    cCtx.moveTo(128, 128);
    cCtx.lineTo(128, 56);
    cCtx.stroke();
    cCtx.lineWidth = 5;
    cCtx.beginPath();
    cCtx.moveTo(128, 128);
    cCtx.lineTo(182, 148);
    cCtx.stroke();
    const cTex = new THREE.CanvasTexture(cCanvas);

    return { wallTexture: wTex, bannerTexture: eTex, clockTexture: cTex };
  }, []);

  const creamTrim = '#e6cf9e';
  const darkWindow = '#291c16';

  // 10 rhythmic window bays on left wing and 10 on right wing (matching photo proportions)
  const wingBays = [
    -23.5, -21.2, -18.9, -16.6, -14.3, -12.0, -9.7, -7.4, -5.1,
    5.1, 7.4, 9.7, 12.0, 14.3, 16.6, 18.9, 21.2, 23.5,
  ];

  return (
    <group position={[0, 0, -10]}>
      {/* Ground Plinth */}
      <mesh position={[0, 0.22, 0]} receiveShadow>
        <boxGeometry args={[54, 0.44, 13.5]} />
        <meshStandardMaterial color="#cbbba0" roughness={0.85} />
      </mesh>

      {/* Main Long Two-Story Cream Facade */}
      <mesh position={[0, 4.1, -1.2]} castShadow receiveShadow>
        <boxGeometry args={[52, 7.4, 9.2]} />
        <meshStandardMaterial
          map={wallTexture}
          bumpMap={wallTexture}
          bumpScale={0.03}
          roughness={0.8}
        />
      </mesh>

      {/* Mid-Floor Horizontal Cream Band */}
      <mesh position={[0, 4.15, 3.44]} castShadow>
        <boxGeometry args={[52.3, 0.34, 0.22]} />
        <meshStandardMaterial color={creamTrim} roughness={0.72} />
      </mesh>

      {/* Flat Stepped Roof Cornice & Parapet (Matching Photo) */}
      <mesh position={[0, 7.95, -1.2]} castShadow>
        <boxGeometry args={[52.6, 0.36, 9.6]} />
        <meshStandardMaterial color={creamTrim} roughness={0.7} />
      </mesh>
      <mesh position={[0, 8.28, -1.2]} castShadow>
        <boxGeometry args={[52.2, 0.32, 9.3]} />
        <meshStandardMaterial map={wallTexture} roughness={0.75} />
      </mesh>

      {/* Rhythmic Pilasters & Two Rows of Dark Rectangular Windows */}
      {wingBays.map((x, i) => (
        <group key={i}>
          {/* Vertical Pilaster */}
          <mesh position={[x - 1.15, 4.15, 3.44]} castShadow>
            <boxGeometry args={[0.32, 7.4, 0.18]} />
            <meshStandardMaterial color={creamTrim} roughness={0.72} />
          </mesh>

          {/* Ground Floor & First Floor Windows */}
          {[2.25, 5.85].map((y, fIdx) => (
            <group key={fIdx} position={[x, y, 3.42]}>
              <mesh>
                <boxGeometry args={[1.38, 2.15, 0.12]} />
                <meshStandardMaterial color={creamTrim} roughness={0.72} />
              </mesh>
              <mesh position={[0, 0, 0.04]}>
                <boxGeometry args={[1.15, 1.9, 0.08]} />
                <meshStandardMaterial color={darkWindow} metalness={0.45} roughness={0.25} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      {/* Central Entrance Portico */}
      <group position={[0, 0, 4.2]}>
        {[0, 1, 2].map((step) => (
          <mesh key={step} position={[0, 0.12 + step * 0.14, 1.75 - step * 0.45]} receiveShadow>
            <boxGeometry args={[8.4 - step * 0.3, 0.14, 0.5]} />
            <meshStandardMaterial color="#d6cab3" roughness={0.85} />
          </mesh>
        ))}

        {/* Portico Canopy Slab */}
        <mesh position={[0, 4.25, 0.3]} castShadow receiveShadow>
          <boxGeometry args={[8.2, 0.42, 3.2]} />
          <meshStandardMaterial color={creamTrim} roughness={0.72} />
        </mesh>

        {/* Four Square/Fluted Portico Columns */}
        {[-3.4, -1.35, 1.35, 3.4].map((px, idx) => (
          <mesh key={idx} position={[px, 2.25, 1.45]} castShadow receiveShadow>
            <boxGeometry args={[0.42, 3.9, 0.42]} />
            <meshStandardMaterial map={wallTexture} roughness={0.74} />
          </mesh>
        ))}

        {/* Main Entrance Doors */}
        <mesh position={[0, 2.05, -0.75]}>
          <boxGeometry args={[3.2, 3.4, 0.2]} />
          <meshStandardMaterial color="#291c16" roughness={0.6} />
        </mesh>

        {/* Full-Width BIRLA VISHVAKARMA MAHAVIDYALAYA Banner */}
        <mesh position={[0, 4.95, 1.72]}>
          <boxGeometry args={[8.0, 1.15, 0.2]} />
          <meshStandardMaterial color={creamTrim} roughness={0.65} />
        </mesh>
        <mesh position={[0, 4.95, 1.84]}>
          <planeGeometry args={[7.7, 0.98]} />
          <meshStandardMaterial map={bannerTexture} roughness={0.35} />
        </mesh>

        {/* Sculpted Circular BVM Gear/Wheel Emblem Crest (Photo 1) */}
        <group position={[0, 6.25, 1.92]}>
          <mesh>
            <torusGeometry args={[0.72, 0.09, 12, 28]} />
            <meshStandardMaterial color="#e6cf9e" roughness={0.55} />
          </mesh>
          <mesh>
            <torusGeometry args={[0.42, 0.06, 10, 22]} />
            <meshStandardMaterial color="#d4af37" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[1.35, 0.06, 0.05]} />
            <meshStandardMaterial color="#e6cf9e" />
          </mesh>
          <mesh rotation={[0, 0, -Math.PI / 4]}>
            <boxGeometry args={[1.35, 0.06, 0.05]} />
            <meshStandardMaterial color="#e6cf9e" />
          </mesh>
        </group>
      </group>

      {/* Iconic Central Square Flat-Topped Clock Tower (Matching Photo) */}
      <group position={[0, 8.4, 1.15]}>
        <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.8, 5.2, 5.2]} />
          <meshStandardMaterial map={wallTexture} roughness={0.74} />
        </mesh>

        {/* Dark Vertical Louvered Center Panel on Clock Tower */}
        <mesh position={[0, 2.55, 2.62]}>
          <boxGeometry args={[1.95, 4.6, 0.12]} />
          <meshStandardMaterial color="#3b271c" roughness={0.65} />
        </mesh>

        {/* Round White Clock Face Centered in Upper Louver Panel */}
        <mesh position={[0, 3.4, 2.7]}>
          <circleGeometry args={[1.05, 32]} />
          <meshStandardMaterial map={clockTexture} roughness={0.35} />
        </mesh>
        {/* Side & Rear Clock Faces */}
        <mesh position={[0, 3.4, -2.62]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[1.05, 32]} />
          <meshStandardMaterial map={clockTexture} roughness={0.35} />
        </mesh>

        {/* Stepped Square Top Cornice + Dentil Blocks (Photos 1, 3, 4) */}
        <mesh position={[0, 5.32, 0]} castShadow>
          <boxGeometry args={[7.25, 0.36, 5.65]} />
          <meshStandardMaterial color={creamTrim} roughness={0.7} />
        </mesh>
        {[-3.1, -2.5, -1.9, -1.3, -0.7, -0.1, 0.5, 1.1, 1.7, 2.3, 2.9].map((dx, i) => (
          <mesh key={i} position={[dx, 5.02, 2.7]}>
            <boxGeometry args={[0.26, 0.28, 0.24]} />
            <meshStandardMaterial color="#f5f5f4" roughness={0.68} />
          </mesh>
        ))}

        {/* Rooftop Flagpole */}
        <mesh position={[0, 6.8, 0]}>
          <cylinderGeometry args={[0.04, 0.06, 2.8, 8]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
}
