import React, { useMemo } from 'react';
import * as THREE from 'three';

function createPosterTexture({ title, subtitle, date, bgTop, bgBottom, accent }) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 768; // 2:3 aspect ratio matching poster plane
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 768);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 768);

  ctx.strokeStyle = accent;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 476, 732);

  ctx.fillStyle = accent;
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BVM • UDAAN 2027', 256, 86);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px sans-serif';
  ctx.fillText(title, 256, 350);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '600 26px sans-serif';
  ctx.fillText(subtitle, 256, 412);

  ctx.fillStyle = accent;
  ctx.fillRect(106, 560, 300, 4);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(date, 256, 625);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 16;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Architectural outdoor campus notice & UDAAN 2027 event poster board
 * with crisp high-DPI aspect-matched textures (no cartoon outlines or blur).
 */
export function EventPosterWall({ position = [8.4, 0, 14.5], rotationY = -0.45 }) {
  const posters = useMemo(
    () => [
      {
        tex: createPosterTexture({
          title: 'GARBA NIGHT',
          subtitle: 'BVM Central Lawn',
          date: 'NAVRATRI UTSAV • 8 PM',
          bgTop: '#4c0519',
          bgBottom: '#7c2d12',
          accent: '#fbbf24',
        }),
        x: -1.7,
      },
      {
        tex: createPosterTexture({
          title: 'GS VS LR',
          subtitle: 'The Ultimate Face-Off',
          date: 'MAIN ARENA • 6 PM',
          bgTop: '#0f172a',
          bgBottom: '#312e81',
          accent: '#38bdf8',
        }),
        x: 0,
      },
      {
        tex: createPosterTexture({
          title: 'UDAAN 2027',
          subtitle: 'Innovation & Culture',
          date: 'BIRLA VISHVAKARMA',
          bgTop: '#042f2e',
          bgBottom: '#0f172a',
          accent: '#2dd4bf',
        }),
        x: 1.7,
      },
    ],
    []
  );

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Concrete Base Plinth */}
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.8, 0.28, 0.7]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>
      {/* Brushed Steel Pillars */}
      {[-2.65, 2.65].map((x, i) => (
        <mesh key={i} position={[x, 1.55, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.07, 2.9, 14]} />
          <meshStandardMaterial color="#334155" metalness={0.82} roughness={0.28} />
        </mesh>
      ))}
      {/* Backing Board */}
      <mesh position={[0, 1.65, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 2.35, 0.16]} />
        <meshStandardMaterial color="#0f172a" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Sharp Aspect-Correct Posters (2:3) */}
      {posters.map((p, idx) => (
        <mesh key={idx} position={[p.x, 1.65, 0.09]}>
          <planeGeometry args={[1.38, 2.07]} />
          <meshStandardMaterial map={p.tex} roughness={0.35} metalness={0.05} />
        </mesh>
      ))}
    </group>
  );
}
