import React, { useEffect, useState } from 'react';
import * as THREE from 'three';

/**
 * Displays an authentic user-provided photograph on a sleek 3D metallic frame
 * inside any event environment. Safely handles texture loading errors.
 */
export function PhotoDisplayBoard({
  imageUrl,
  position = [0, 2, 0],
  rotation = [0, 0, 0],
  size = [3.6, 2.2],
  accentColor = '#38bdf8',
}) {
  const [texture, setTexture] = useState(null);

  useEffect(() => {
    if (!imageUrl) return;
    let active = true;
    const loader = new THREE.TextureLoader();
    loader.load(
      imageUrl,
      (tex) => {
        if (!active) {
          tex.dispose();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        setTexture(tex);
      },
      undefined,
      (err) => {
        console.warn('Failed to load event photo texture:', imageUrl, err);
      }
    );
    return () => {
      active = false;
    };
  }, [imageUrl]);

  if (!texture) return null;

  const [w, h] = size;

  return (
    <group position={position} rotation={rotation}>
      {/* Support Stand */}
      <mesh position={[0, -h / 2 - 0.55, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.08, 1.1, 10]} />
        <meshStandardMaterial color="#1e293b" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* Metallic Frame */}
      <mesh castShadow>
        <boxGeometry args={[w + 0.18, h + 0.18, 0.12]} />
        <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Accent Border Strip */}
      <mesh position={[0, h / 2 + 0.09, 0]}>
        <boxGeometry args={[w + 0.18, 0.03, 0.13]} />
        <meshBasicMaterial color={accentColor} />
      </mesh>
      {/* Photograph Plane */}
      <mesh position={[0, 0, 0.07]}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={texture} roughness={0.4} metalness={0.05} />
      </mesh>
    </group>
  );
}
