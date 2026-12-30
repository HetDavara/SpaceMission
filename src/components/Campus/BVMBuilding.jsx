import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Architectural 3D recreation of Birla Vishvakarma Mahavidyalaya (BVM) Main Building:
 * textured cream sandstone walls, recessed ground-floor arched veranda colonnade,
 * upper-floor arched windows with mullions, grand 4-column portico with pediment & BVM emblem,
 * terracotta hipped roof trim, and multi-tiered central clock tower.
 */
export function BVMBuilding() {
  const { wallTexture, roofTexture, emblemTexture, clockTexture } = useMemo(() => {
    // Procedural Cream Sandstone / Heritage Plaster Texture
    const wCanvas = document.createElement('canvas');
    wCanvas.width = 512;
    wCanvas.height = 512;
    const wCtx = wCanvas.getContext('2d');
    wCtx.fillStyle = '#efe0c4';
    wCtx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 3600; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const alpha = Math.random() * 0.065;
      wCtx.fillStyle = Math.random() > 0.5 ? `rgba(150,115,75,${alpha})` : `rgba(255,252,240,${alpha})`;
      wCtx.fillRect(x, y, 4, 3);
    }
    wCtx.strokeStyle = 'rgba(160, 130, 90, 0.16)';
    wCtx.lineWidth = 1;
    for (let y = 0; y < 512; y += 32) {
      wCtx.beginPath();
      wCtx.moveTo(0, y);
      wCtx.lineTo(512, y);
      wCtx.stroke();
    }
    const wTex = new THREE.CanvasTexture(wCanvas);
    wTex.wrapS = THREE.RepeatWrapping;
    wTex.wrapT = THREE.RepeatWrapping;
    wTex.repeat.set(6, 2);

    // Terracotta Roof Tile Texture
    const rCanvas = document.createElement('canvas');
    rCanvas.width = 256;
    rCanvas.height = 256;
    const rCtx = rCanvas.getContext('2d');
    rCtx.fillStyle = '#8b3e24';
    rCtx.fillRect(0, 0, 256, 256);
    rCtx.strokeStyle = 'rgba(55, 20, 10, 0.35)';
    rCtx.lineWidth = 2;
    for (let x = 0; x < 256; x += 16) {
      rCtx.beginPath();
      rCtx.moveTo(x, 0);
      rCtx.lineTo(x, 256);
      rCtx.stroke();
    }
    const rTex = new THREE.CanvasTexture(rCanvas);
    rTex.wrapS = THREE.RepeatWrapping;
    rTex.wrapT = THREE.RepeatWrapping;
    rTex.repeat.set(10, 2);

    // High-resolution Full College Name Banner Texture (zero cut-off)
    const eCanvas = document.createElement('canvas');
    eCanvas.width = 1280;
    eCanvas.height = 256;
    const eCtx = eCanvas.getContext('2d');
    eCtx.fillStyle = '#0f1f44';
    eCtx.fillRect(0, 0, 1280, 256);
    eCtx.strokeStyle = '#d4af37';
    eCtx.lineWidth = 8;
    eCtx.strokeRect(12, 12, 1256, 232);
    eCtx.fillStyle = '#fef3c7';
    eCtx.font = 'bold 50px Georgia, serif';
    eCtx.textAlign = 'center';
    eCtx.textBaseline = 'middle';
    eCtx.fillText('BIRLA VISHVAKARMA MAHAVIDYALAYA', 640, 102);
    eCtx.fillStyle = '#fbbf24';
    eCtx.font = '600 24px sans-serif';
    eCtx.fillText('ENGINEERING COLLEGE • VALLABH VIDYANAGAR • EST. 1948', 640, 176);
    const eTex = new THREE.CanvasTexture(eCanvas);

    // Classic Illuminated Clock Face
    const cCanvas = document.createElement('canvas');
    cCanvas.width = 256;
    cCanvas.height = 256;
    const cCtx = cCanvas.getContext('2d');
    cCtx.fillStyle = '#fefce8';
    cCtx.beginPath();
    cCtx.arc(128, 128, 120, 0, Math.PI * 2);
    cCtx.fill();
    cCtx.strokeStyle = '#78350f';
    cCtx.lineWidth = 10;
    cCtx.stroke();
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      cCtx.save();
      cCtx.translate(128, 128);
      cCtx.rotate(ang);
      cCtx.fillStyle = '#1e293b';
      cCtx.fillRect(-3, -104, 6, 18);
      cCtx.restore();
    }
    cCtx.strokeStyle = '#0f172a';
    cCtx.lineWidth = 7;
    cCtx.lineCap = 'round';
    cCtx.beginPath();
    cCtx.moveTo(128, 128);
    cCtx.lineTo(128, 56);
    cCtx.stroke();
    cCtx.lineWidth = 5;
    cCtx.beginPath();
    cCtx.moveTo(128, 128);
    cCtx.lineTo(182, 146);
    cCtx.stroke();
    const cTex = new THREE.CanvasTexture(cCanvas);

    return {
      wallTexture: wTex,
      roofTexture: rTex,
      emblemTexture: eTex,
      clockTexture: cTex,
    };
  }, []);

  const creamTrim = '#e2cfa9';
  const windowGlass = '#142a46';
  const wingBays = [-16.8, -13.8, -10.8, -7.8, 7.8, 10.8, 13.8, 16.8];

  return (
    <group position={[0, 0, -10]}>
      {/* Sandstone Ground Plinth */}
      <mesh position={[0, 0.28, 0]} receiveShadow>
        <boxGeometry args={[44, 0.56, 14.8]} />
        <meshStandardMaterial color="#c9bca4" roughness={0.85} />
      </mesh>

      {/* Main Two-Story Academic Core (Recessed behind veranda on ground floor) */}
      <mesh position={[0, 4.5, -1.6]} castShadow receiveShadow>
        <boxGeometry args={[41, 8.0, 9.4]} />
        <meshStandardMaterial
          map={wallTexture}
          bumpMap={wallTexture}
          bumpScale={0.04}
          roughness={0.82}
        />
      </mesh>

      {/* Ground-Floor Veranda Ceiling & First-Floor Balcony Slab */}
      <mesh position={[0, 4.35, 3.65]} castShadow receiveShadow>
        <boxGeometry args={[41.4, 0.32, 2.1]} />
        <meshStandardMaterial color={creamTrim} roughness={0.72} />
      </mesh>

      {/* Decorative Cornice & Pitched Terracotta Roof Eaves */}
      <mesh position={[0, 8.65, -1.4]} castShadow>
        <boxGeometry args={[42.2, 0.45, 11.2]} />
        <meshStandardMaterial color={creamTrim} roughness={0.7} />
      </mesh>
      <mesh position={[0, 9.35, -1.4]} castShadow>
        <boxGeometry args={[41.4, 0.95, 10.4]} />
        <meshStandardMaterial map={roofTexture} roughness={0.68} />
      </mesh>

      {/* Corner Heritage Pavilions (Left & Right) */}
      {[-19.2, 19.2].map((x, idx) => (
        <group key={idx} position={[x, 4.9, -0.5]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.4, 9.0, 11.6]} />
            <meshStandardMaterial map={wallTexture} roughness={0.75} />
          </mesh>
          <mesh position={[0, 4.85, 0]} castShadow>
            <boxGeometry args={[4.9, 0.75, 12.1]} />
            <meshStandardMaterial map={roofTexture} roughness={0.65} />
          </mesh>
        </group>
      ))}

      {/* Rhythmic Wing Bays: Ground Colonnade Piers + Upper Arched Windows */}
      {wingBays.map((x, i) => (
        <group key={i}>
          {/* Ground-Floor Veranda Pier */}
          <mesh position={[x - 1.5, 2.4, 4.35]} castShadow receiveShadow>
            <boxGeometry args={[0.48, 3.85, 0.48]} />
            <meshStandardMaterial map={wallTexture} roughness={0.72} />
          </mesh>
          {/* Upper Pilaster */}
          <mesh position={[x - 1.5, 6.45, 3.22]} castShadow>
            <boxGeometry args={[0.36, 4.0, 0.24]} />
            <meshStandardMaterial color={creamTrim} roughness={0.72} />
          </mesh>

          {/* Ground-Floor Recessed Door/Window behind Veranda */}
          <group position={[x, 2.25, 3.12]}>
            <mesh>
              <boxGeometry args={[1.65, 2.25, 0.14]} />
              <meshStandardMaterial color={creamTrim} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <boxGeometry args={[1.3, 1.9, 0.08]} />
              <meshStandardMaterial color={windowGlass} metalness={0.68} roughness={0.14} />
            </mesh>
          </group>

          {/* First-Floor Arched Window with Mullions */}
          <group position={[x, 6.25, 3.18]}>
            <mesh>
              <boxGeometry args={[1.78, 2.3, 0.18]} />
              <meshStandardMaterial color={creamTrim} roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.15, 0.02]}>
              <cylinderGeometry args={[0.84, 0.84, 0.16, 16, 1, false, 0, Math.PI]} rotation={[0, 0, Math.PI / 2]} />
              <meshStandardMaterial color={creamTrim} roughness={0.7} />
            </mesh>
            <mesh position={[0, 0, 0.06]}>
              <boxGeometry args={[1.4, 1.95, 0.1]} />
              <meshStandardMaterial color={windowGlass} metalness={0.7} roughness={0.12} />
            </mesh>
            <mesh position={[0, 0, 0.12]}>
              <boxGeometry args={[0.06, 1.95, 0.04]} />
              <meshStandardMaterial color={creamTrim} />
            </mesh>
            <mesh position={[0, 0.15, 0.12]}>
              <boxGeometry args={[1.4, 0.06, 0.04]} />
              <meshStandardMaterial color={creamTrim} />
            </mesh>
            <mesh position={[0, -1.18, 0.14]}>
              <boxGeometry args={[1.95, 0.14, 0.26]} />
              <meshStandardMaterial color="#d4be98" roughness={0.8} />
            </mesh>
          </group>
        </group>
      ))}

      {/* Grand Central Entrance Portico */}
      <group position={[0, 0, 5.1]}>
        {[0, 1, 2, 3].map((step) => (
          <mesh key={step} position={[0, 0.14 + step * 0.15, 2.35 - step * 0.5]} receiveShadow>
            <boxGeometry args={[10.8 - step * 0.35, 0.16, 0.56]} />
            <meshStandardMaterial color="#d6cab3" roughness={0.85} />
          </mesh>
        ))}

        {/* Portico Roof & Balustrade */}
        <mesh position={[0, 5.2, 0.2]} castShadow receiveShadow>
          <boxGeometry args={[10.6, 0.55, 4.8]} />
          <meshStandardMaterial color={creamTrim} roughness={0.7} />
        </mesh>
        <mesh position={[0, 5.75, 2.45]} castShadow>
          <boxGeometry args={[10.6, 0.55, 0.26]} />
          <meshStandardMaterial color={creamTrim} roughness={0.7} />
        </mesh>

        {/* Four Classical Columns */}
        {[-4.2, -1.65, 1.65, 4.2].map((px, idx) => (
          <group key={idx} position={[px, 2.7, 1.95]}>
            <mesh castShadow receiveShadow>
              <cylinderGeometry args={[0.31, 0.37, 4.6, 20]} />
              <meshStandardMaterial map={wallTexture} roughness={0.72} />
            </mesh>
            <mesh position={[0, -2.25, 0]}>
              <boxGeometry args={[0.92, 0.32, 0.92]} />
              <meshStandardMaterial color={creamTrim} roughness={0.75} />
            </mesh>
            <mesh position={[0, 2.2, 0]}>
              <boxGeometry args={[0.9, 0.28, 0.9]} />
              <meshStandardMaterial color={creamTrim} roughness={0.75} />
            </mesh>
          </group>
        ))}

        {/* Main Entrance Double Doors */}
        <mesh position={[0, 2.25, -0.95]}>
          <boxGeometry args={[3.5, 3.85, 0.22]} />
          <meshStandardMaterial color="#3e2723" roughness={0.55} />
        </mesh>
        <mesh position={[0, 4.38, -0.92]}>
          <boxGeometry args={[3.7, 0.42, 0.25]} />
          <meshStandardMaterial color="#d4af37" metalness={0.68} roughness={0.26} />
        </mesh>

        {/* Full-Width BIRLA VISHVAKARMA MAHAVIDYALAYA Banner */}
        <mesh position={[0, 7.05, -0.78]}>
          <boxGeometry args={[10.4, 2.2, 0.28]} />
          <meshStandardMaterial color={creamTrim} roughness={0.65} />
        </mesh>
        <mesh position={[0, 7.05, -0.62]}>
          <planeGeometry args={[10.0, 1.96]} />
          <meshStandardMaterial map={emblemTexture} roughness={0.35} />
        </mesh>
      </group>

      {/* Iconic Central Elevated Clock Tower */}
      <group position={[0, 9.6, 0]}>
        <mesh position={[0, 2.7, 0]} castShadow receiveShadow>
          <boxGeometry args={[6.0, 5.4, 6.0]} />
          <meshStandardMaterial map={wallTexture} roughness={0.74} />
        </mesh>
        {[
          [-2.9, -2.9],
          [2.9, -2.9],
          [-2.9, 2.9],
          [2.9, 2.9],
        ].map(([cx, cz], idx) => (
          <mesh key={idx} position={[cx, 2.7, cz]} castShadow>
            <boxGeometry args={[0.6, 5.5, 0.6]} />
            <meshStandardMaterial color={creamTrim} roughness={0.7} />
          </mesh>
        ))}

        {/* Clock Chamber */}
        <mesh position={[0, 7.3, 0]} castShadow>
          <boxGeometry args={[4.7, 3.9, 4.7]} />
          <meshStandardMaterial map={wallTexture} roughness={0.72} />
        </mesh>

        {[
          { pos: [0, 7.4, 2.39], rot: [0, 0, 0] },
          { pos: [0, 7.4, -2.39], rot: [0, Math.PI, 0] },
          { pos: [2.39, 7.4, 0], rot: [0, Math.PI / 2, 0] },
          { pos: [-2.39, 7.4, 0], rot: [0, -Math.PI / 2, 0] },
        ].map((face, idx) => (
          <mesh key={idx} position={face.pos} rotation={face.rot}>
            <circleGeometry args={[1.28, 28]} />
            <meshStandardMaterial map={clockTexture} emissive="#fef9c3" emissiveIntensity={0.22} roughness={0.35} />
          </mesh>
        ))}

        <mesh position={[0, 9.4, 0]} castShadow>
          <boxGeometry args={[5.2, 0.44, 5.2]} />
          <meshStandardMaterial map={roofTexture} roughness={0.65} />
        </mesh>
        <mesh position={[0, 10.45, 0]} castShadow>
          <sphereGeometry args={[2.1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
          <meshStandardMaterial map={roofTexture} roughness={0.55} />
        </mesh>
        <mesh position={[0, 12.4, 0]}>
          <cylinderGeometry args={[0.06, 0.14, 2.1, 10]} />
          <meshStandardMaterial color="#d4af37" metalness={0.88} roughness={0.22} />
        </mesh>
      </group>
    </group>
  );
}
