import React, { useMemo } from 'react';
import * as THREE from 'three';

function CampusBench({ position, rotationY = 0 }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Cast Iron Side Frames */}
      {[-0.68, 0.68].map((x, i) => (
        <group key={i} position={[x, 0, 0]}>
          <mesh position={[0, 0.22, 0.16]} castShadow>
            <boxGeometry args={[0.06, 0.44, 0.06]} />
            <meshStandardMaterial color="#1e293b" metalness={0.78} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.42, -0.16]} castShadow>
            <boxGeometry args={[0.06, 0.84, 0.06]} />
            <meshStandardMaterial color="#1e293b" metalness={0.78} roughness={0.38} />
          </mesh>
        </group>
      ))}
      {/* Wooden Seat & Backrest Slats */}
      <mesh position={[0, 0.44, 0.02]} castShadow>
        <boxGeometry args={[1.55, 0.05, 0.42]} />
        <meshStandardMaterial color="#78350f" roughness={0.72} />
      </mesh>
      <mesh position={[0, 0.72, -0.16]} rotation={[-0.15, 0, 0]} castShadow>
        <boxGeometry args={[1.55, 0.28, 0.045]} />
        <meshStandardMaterial color="#78350f" roughness={0.72} />
      </mesh>
    </group>
  );
}

function CampusDustbin({ position, color }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.38, 0]} castShadow>
        <boxGeometry args={[0.42, 0.72, 0.42]} />
        <meshStandardMaterial color={color} roughness={0.45} metalness={0.15} />
      </mesh>
      <mesh position={[0, 0.76, 0]} castShadow>
        <boxGeometry args={[0.46, 0.08, 0.46]} />
        <meshStandardMaterial color="#0f172a" roughness={0.5} />
      </mesh>
    </group>
  );
}

function StreetLight({ position }) {
  return (
    <group position={position}>
      <mesh position={[0, 2.2, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.095, 4.4, 10]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.32} />
      </mesh>
      <mesh position={[0, 4.45, 0]}>
        <sphereGeometry args={[0.18, 12, 12]} />
        <meshStandardMaterial color="#fef9c3" emissive="#fde047" emissiveIntensity={0.35} roughness={0.2} />
      </mesh>
    </group>
  );
}

/**
 * Authentic campus street props visible in Photo 2:
 * color-coded campus dustbins along the left walkway, campus benches,
 * streetlights, directional signboard, and main entrance gate.
 */
export function CampusProps() {
  const signTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 176);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BVM MAIN BLOCK', 256, 82);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 22px sans-serif';
    ctx.fillText('FOUNTAIN PLAZA • EST. 1948', 256, 134);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

  return (
    <group>
      {/* Color-coded Campus Dustbins along Left Walkway (Photo 2) */}
      <CampusDustbin position={[-10.2, 0, 6.5]} color="#dc2626" />
      <CampusDustbin position={[-10.2, 0, 10.5]} color="#2563eb" />
      <CampusDustbin position={[-10.2, 0, 14.5]} color="#dc2626" />
      <CampusDustbin position={[-10.2, 0, 18.5]} color="#16a34a" />

      {/* Shaded Campus Benches */}
      <CampusBench position={[-4.6, 0, 16.5]} rotationY={Math.PI} />
      <CampusBench position={[7.4, 0, 16.5]} rotationY={Math.PI} />

      {/* Campus Streetlights */}
      <StreetLight position={[-5.6, 0, 4.0]} />
      <StreetLight position={[-5.6, 0, 13.5]} />
      <StreetLight position={[7.4, 0, 4.0]} />
      <StreetLight position={[7.4, 0, 13.5]} />

      {/* Campus Directional Signboard */}
      <group position={[-5.5, 0, 18.8]} rotation={[0, 0.35, 0]}>
        <mesh position={[0, 1.0, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.055, 2.0, 10]} />
          <meshStandardMaterial color="#334155" metalness={0.8} roughness={0.3} />
        </mesh>
        <mesh position={[0, 1.85, 0]} castShadow>
          <boxGeometry args={[1.65, 0.65, 0.08]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
        </mesh>
        <mesh position={[0, 1.85, 0.045]}>
          <planeGeometry args={[1.55, 0.56]} />
          <meshStandardMaterial map={signTex} roughness={0.4} />
        </mesh>
      </group>

    </group>
  );
}
