import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SKIN_TONES = ['#e2b49a', '#d29978', '#c0825b', '#ecc4ab'];
const GS_COLORS = ['#1d4ed8', '#2563eb', '#0284c7', '#334155'];
const LR_COLORS = ['#be185d', '#db2777', '#9333ea', '#e11d48'];

function AudienceMember({ position, shirtColor, skinTone, scale, styleType, index }) {
  const ref = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ref.current) {
      const jump = styleType === 0 ? Math.max(0, Math.sin(t * 5.0 + index * 0.7)) * 0.14 : Math.sin(t * 2.4 + index) * 0.03;
      ref.current.position.y = position[1] + jump;
    }
    if (leftArmRef.current && rightArmRef.current) {
      if (styleType === 1) {
        // Clapping animation
        const clap = Math.sin(t * 6.5 + index) * 0.25;
        leftArmRef.current.rotation.z = -0.35 + clap;
        rightArmRef.current.rotation.z = 0.35 - clap;
      } else {
        // Cheering / waving lightstick
        const wave = Math.sin(t * 4.2 + index * 0.9) * 0.28;
        rightArmRef.current.rotation.x = -0.6 + wave;
        leftArmRef.current.rotation.x = -0.15;
      }
    }
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      {/* Legs */}
      <mesh position={[-0.08, 0.24, 0]}>
        <capsuleGeometry args={[0.055, 0.34, 6, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>
      <mesh position={[0.08, 0.24, 0]}>
        <capsuleGeometry args={[0.055, 0.34, 6, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.8} />
      </mesh>

      {/* Torso */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <capsuleGeometry args={[0.16, 0.44, 6, 10]} />
        <meshStandardMaterial color={shirtColor} roughness={0.62} />
      </mesh>

      {/* Head */}
      <mesh position={[0, 1.22, 0]} castShadow>
        <sphereGeometry args={[0.125, 10, 10]} />
        <meshStandardMaterial color={skinTone} roughness={0.7} />
      </mesh>

      {/* Left Arm */}
      <group ref={leftArmRef} position={[-0.2, 0.88, 0]}>
        <mesh position={[0, -0.16, 0]}>
          <cylinderGeometry args={[0.04, 0.036, 0.34, 8]} />
          <meshStandardMaterial color={shirtColor} />
        </mesh>
      </group>

      {/* Right Arm + Lightstick */}
      <group ref={rightArmRef} position={[0.2, 0.88, 0]}>
        <mesh position={[0, -0.16, 0]}>
          <cylinderGeometry args={[0.04, 0.036, 0.34, 8]} />
          <meshStandardMaterial color={shirtColor} />
        </mesh>
        {styleType !== 1 && (
          <mesh position={[0, -0.32, 0.12]} rotation={[Math.PI / 3, 0, 0]}>
            <cylinderGeometry args={[0.018, 0.018, 0.32, 6]} />
            <meshBasicMaterial color={index % 2 === 0 ? '#38bdf8' : '#ec4899'} />
          </mesh>
        )}
      </group>
    </group>
  );
}

/**
 * Preserved GS vs LR showdown arena environment with enhanced stage reflections,
 * side vertical LED banners, and diverse animated student audience.
 */
export function GSLREnvironment() {
  const beamLeftRef = useRef();
  const beamRightRef = useRef();

  const mainLedTex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 1024, 0);
    grad.addColorStop(0, '#1e3a8a');
    grad.addColorStop(0.5, '#090d16');
    grad.addColorStop(1, '#831843');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 512);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 8;
    ctx.strokeRect(18, 18, 988, 476);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '900 120px Orbitron, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('GS', 240, 270);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'italic bold 64px sans-serif';
    ctx.fillText('VS', 512, 260);

    ctx.fillStyle = '#f472b6';
    ctx.font = '900 120px Orbitron, sans-serif';
    ctx.fillText('LR', 784, 270);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('UDAAN 2027 • THE ULTIMATE FACE-OFF', 512, 395);

    return new THREE.CanvasTexture(c);
  }, []);

  const audience = useMemo(() => {
    const items = [];
    const rows = 5;
    const cols = 14;
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = (c - (cols - 1) / 2) * 1.65;
        if (Math.abs(x) < 2.2) continue;
        const z = 2.5 + r * 2.1;
        const isGS = x < 0;
        const palette = isGS ? GS_COLORS : LR_COLORS;
        items.push({
          id: idx,
          pos: [x + ((idx % 3) - 1) * 0.14, 0, z],
          shirtColor: palette[idx % palette.length],
          skinTone: SKIN_TONES[idx % SKIN_TONES.length],
          scale: 0.92 + (idx % 4) * 0.045,
          styleType: idx % 3,
        });
        idx++;
      }
    }
    return items;
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (beamLeftRef.current) {
      beamLeftRef.current.rotation.z = -0.35 + Math.sin(t * 1.8) * 0.45;
      beamLeftRef.current.rotation.x = 0.45 + Math.cos(t * 1.3) * 0.2;
    }
    if (beamRightRef.current) {
      beamRightRef.current.rotation.z = 0.35 - Math.sin(t * 1.8) * 0.45;
      beamRightRef.current.rotation.x = 0.45 + Math.cos(t * 1.3) * 0.2;
    }
  });

  return (
    <group>
      {/* Reflective Arena Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color="#090d1a" metalness={0.56} roughness={0.18} />
      </mesh>

      {/* Perimeter Audience Lighting Towers (Full-Venue Illumination) */}
      {[-14.5, 14.5].map((tx, sideIdx) =>
        [2, 8, 14].map((tz, rIdx) => {
          const teamColor = sideIdx === 0 ? '#38bdf8' : '#ec4899';
          return (
            <group key={`${tx}_${tz}`} position={[tx, 0, tz]}>
              <mesh position={[0, 3.6, 0]} castShadow>
                <boxGeometry args={[0.36, 7.2, 0.36]} />
                <meshStandardMaterial color="#1e293b" metalness={0.8} />
              </mesh>
              <mesh position={[0, 3.8, 0]}>
                <boxGeometry args={[0.14, 5.2, 0.14]} />
                <meshBasicMaterial color={teamColor} />
              </mesh>
              <pointLight
                position={[sideIdx === 0 ? 1.5 : -1.5, 5.5, 0]}
                color={teamColor}
                intensity={14}
                distance={22}
              />
              {/* Soft Floor Reflection Pool */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[sideIdx === 0 ? 2.5 : -2.5, 0.01, 0]}>
                <circleGeometry args={[3.6, 20]} />
                <meshBasicMaterial color={teamColor} transparent opacity={0.07} />
              </mesh>
            </group>
          );
        })
      )}

      {/* Main Showdown Stage */}
      <group position={[0, 0, -9]}>
        <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
          <boxGeometry args={[24, 1.8, 9]} />
          <meshStandardMaterial color="#0f172a" metalness={0.62} roughness={0.26} />
        </mesh>
        <mesh position={[-6, 1.78, 4.52]}>
          <boxGeometry args={[12, 0.14, 0.12]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[6, 1.78, 4.52]}>
          <boxGeometry args={[12, 0.14, 0.12]} />
          <meshBasicMaterial color="#ec4899" />
        </mesh>

        {/* Central Runway Catwalk */}
        <mesh position={[0, 0.85, 8.5]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 1.7, 9.5]} />
          <meshStandardMaterial color="#111827" metalness={0.65} roughness={0.24} />
        </mesh>
        <mesh position={[-1.72, 1.68, 8.5]}>
          <boxGeometry args={[0.08, 0.12, 9.5]} />
          <meshBasicMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[1.72, 1.68, 8.5]}>
          <boxGeometry args={[0.08, 0.12, 9.5]} />
          <meshBasicMaterial color="#ec4899" />
        </mesh>

        {/* GS & LR Podiums */}
        <mesh position={[-6.5, 2.35, 2.2]} castShadow>
          <cylinderGeometry args={[0.55, 0.72, 1.1, 12]} />
          <meshStandardMaterial color="#1d4ed8" metalness={0.5} roughness={0.3} />
        </mesh>
        <mesh position={[6.5, 2.35, 2.2]} castShadow>
          <cylinderGeometry args={[0.55, 0.72, 1.1, 12]} />
          <meshStandardMaterial color="#be185d" metalness={0.5} roughness={0.3} />
        </mesh>

        {/* Giant Central LED Screen */}
        <mesh position={[0, 6.2, -3.4]}>
          <boxGeometry args={[16.8, 7.6, 0.45]} />
          <meshStandardMaterial color="#020617" />
        </mesh>
        <mesh position={[0, 6.2, -3.14]}>
          <planeGeometry args={[16, 7]} />
          <meshBasicMaterial map={mainLedTex} />
        </mesh>

        {/* Side Vertical LED Accent Panels */}
        <mesh position={[-10.2, 5.8, -2.8]}>
          <boxGeometry args={[2.1, 6.2, 0.3]} />
          <meshStandardMaterial color="#0ea5e9" emissive="#0284c7" emissiveIntensity={0.75} />
        </mesh>
        <mesh position={[10.2, 5.8, -2.8]}>
          <boxGeometry args={[2.1, 6.2, 0.3]} />
          <meshStandardMaterial color="#ec4899" emissive="#db2777" emissiveIntensity={0.75} />
        </mesh>

        {/* Overhead Arena Truss */}
        <mesh position={[-11, 5.5, 3.8]}>
          <boxGeometry args={[0.5, 9.5, 0.5]} />
          <meshStandardMaterial color="#334155" metalness={0.8} />
        </mesh>
        <mesh position={[11, 5.5, 3.8]}>
          <boxGeometry args={[0.5, 9.5, 0.5]} />
          <meshStandardMaterial color="#334155" metalness={0.8} />
        </mesh>
        <mesh position={[0, 10.2, 3.8]}>
          <boxGeometry args={[22.5, 0.5, 0.5]} />
          <meshStandardMaterial color="#334155" metalness={0.8} />
        </mesh>

        {/* Dynamic Sweeping Stage Beams */}
        <group ref={beamLeftRef} position={[-7, 10, 3.8]}>
          <mesh position={[0, -6.5, 0]}>
            <coneGeometry args={[2.8, 13, 18, 1, true]} />
            <meshBasicMaterial color="#38bdf8" transparent opacity={0.16} side={THREE.DoubleSide} />
          </mesh>
        </group>
        <group ref={beamRightRef} position={[7, 10, 3.8]}>
          <mesh position={[0, -6.5, 0]}>
            <coneGeometry args={[2.8, 13, 18, 1, true]} />
            <meshBasicMaterial color="#ec4899" transparent opacity={0.16} side={THREE.DoubleSide} />
          </mesh>
        </group>

        <pointLight position={[-6, 7, 3]} color="#38bdf8" intensity={24} distance={26} />
        <pointLight position={[6, 7, 3]} color="#ec4899" intensity={24} distance={26} />
      </group>

      {/* Diverse Cheering Student Audience */}
      {audience.map((person) => (
        <AudienceMember
          key={person.id}
          index={person.id}
          position={person.pos}
          shirtColor={person.shirtColor}
          skinTone={person.skinTone}
          scale={person.scale}
          styleType={person.styleType}
        />
      ))}
    </group>
  );
}
