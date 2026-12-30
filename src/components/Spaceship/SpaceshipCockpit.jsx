import React, { forwardRef, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { ArrowRight, Sparkles } from 'lucide-react';
import * as THREE from 'three';
import { EVENTS } from '../../data/events';
import { soundEngine } from '../../utils/soundEngine';

/**
 * Spacious, panoramic 3D Spaceplane Cockpit Interior:
 * Wide dark-metallic cockpit (~4.8m wide), sweeping curved panoramic windshield,
 * detailed ceiling ribs & overhead switch panels, multi-tiered pilot & co-pilot consoles,
 * 5 procedural MFD displays, tactile glowing buttons/switches, pilot seats,
 * and floating holographic destination panels positioned in the center of the windshield.
 */
export const SpaceshipCockpit = forwardRef(function SpaceshipCockpit(
  {
    visible = false,
    position = [0, 0, 0],
    rotationY = 0,
    pitchX = 0,
    activeScene = 'bvm',
    showSelector = false,
    flightActive = false,
    isPortrait = false,
    onSelectDestination,
  },
  forwardedRef
) {
  const radarRef = useRef();
  const holoLeftRef = useRef();
  const holoRightRef = useRef();

  const { centerMfdTex, sideMfdTex, navGridTex } = useMemo(() => {
    // Center Orbital Horizon & Flight MFD
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#031224';
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 240);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(50, 128);
    ctx.lineTo(462, 128);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(256, 128, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 20px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SPACEPLANE FLIGHT DECK • ONLINE', 256, 38);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '16px monospace';
    ctx.fillText('ALT: 145 KM   MACH 4.6   RCS: NOMINAL', 256, 226);

    // Side Telemetry MFD
    const s = document.createElement('canvas');
    s.width = 256;
    s.height = 256;
    const sCtx = s.getContext('2d');
    sCtx.fillStyle = '#041428';
    sCtx.fillRect(0, 0, 256, 256);
    sCtx.strokeStyle = '#06b6d4';
    sCtx.lineWidth = 4;
    sCtx.strokeRect(8, 8, 240, 240);
    sCtx.fillStyle = '#22d3ee';
    for (let i = 0; i < 6; i++) {
      sCtx.fillRect(28, 42 + i * 32, 75 + ((i * 41) % 115), 14);
    }

    // Navigation Grid MFD
    const n = document.createElement('canvas');
    n.width = 256;
    n.height = 256;
    const nCtx = n.getContext('2d');
    nCtx.fillStyle = '#031122';
    nCtx.fillRect(0, 0, 256, 256);
    nCtx.strokeStyle = 'rgba(34, 211, 238, 0.35)';
    nCtx.lineWidth = 1.5;
    for (let i = 32; i < 256; i += 32) {
      nCtx.beginPath();
      nCtx.moveTo(i, 16);
      nCtx.lineTo(i, 240);
      nCtx.stroke();
      nCtx.beginPath();
      nCtx.moveTo(16, i);
      nCtx.lineTo(240, i);
      nCtx.stroke();
    }
    nCtx.strokeStyle = '#22d3ee';
    nCtx.lineWidth = 3;
    nCtx.beginPath();
    nCtx.arc(128, 128, 72, 0, Math.PI * 2);
    nCtx.stroke();

    return {
      centerMfdTex: new THREE.CanvasTexture(c),
      sideMfdTex: new THREE.CanvasTexture(s),
      navGridTex: new THREE.CanvasTexture(n),
    };
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (radarRef.current) {
      radarRef.current.rotation.z = t * (flightActive ? 2.6 : 0.75);
    }
    if (holoLeftRef.current) {
      const baseY = isPortrait ? 1.72 : 1.46;
      holoLeftRef.current.position.y = baseY + Math.sin(t * 1.9) * 0.02;
    }
    if (holoRightRef.current) {
      const baseY = isPortrait ? 1.24 : 1.46;
      holoRightRef.current.position.y = baseY + Math.sin(t * 1.9 + 1.2) * 0.02;
    }
  });

  if (!visible) return null;

  const availableDestinations = EVENTS.filter((ev) => ev.id !== activeScene);

  return (
    <group ref={forwardedRef} position={position} rotation={[pitchX, rotationY, 0]}>
      {/* Cyan / Turquoise Ambient Cockpit Lighting */}
      <pointLight position={[0, 2.05, -0.4]} color="#22d3ee" intensity={4.8} distance={9} />
      <pointLight position={[-1.4, 1.1, -1.3]} color="#06b6d4" intensity={2.6} distance={6} />
      <pointLight position={[1.4, 1.1, -1.3]} color="#06b6d4" intensity={2.6} distance={6} />

      {/* Wide Metallic Floor & Angled Side Bulkheads */}
      <mesh position={[0, 0.02, -0.7]}>
        <boxGeometry args={[4.6, 0.14, 4.8]} />
        <meshStandardMaterial color="#070d1a" metalness={0.88} roughness={0.26} />
      </mesh>
      <mesh position={[-2.15, 1.15, -0.8]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[0.18, 2.3, 4.4]} />
        <meshStandardMaterial color="#131e31" metalness={0.86} roughness={0.26} />
      </mesh>
      <mesh position={[2.15, 1.15, -0.8]} rotation={[0, 0, 0.18]}>
        <boxGeometry args={[0.18, 2.3, 4.4]} />
        <meshStandardMaterial color="#131e31" metalness={0.86} roughness={0.26} />
      </mesh>

      {/* Glowing Turquoise Wall Conduits */}
      {[-1.98, 1.98].map((x, idx) => (
        <mesh key={idx} position={[x, 1.0, -1.1]}>
          <boxGeometry args={[0.025, 0.045, 2.8]} />
          <meshBasicMaterial color="#22d3ee" />
        </mesh>
      ))}

      {/* Wide Side Control Panels with Illuminated Buttons & Switches */}
      {[-1.72, 1.72].map((x, idx) => (
        <group key={idx} position={[x, 0.62, -1.05]} rotation={[0, idx === 0 ? 0.24 : -0.24, 0]}>
          <mesh>
            <boxGeometry args={[0.52, 0.26, 1.95]} />
            <meshStandardMaterial color="#0f172a" metalness={0.85} roughness={0.3} />
          </mesh>
          {[-0.65, -0.4, -0.15, 0.1, 0.35, 0.6].map((z, bIdx) => (
            <mesh key={bIdx} position={[0, 0.14, z]}>
              <boxGeometry args={[0.24, 0.022, 0.1]} />
              <meshBasicMaterial color={bIdx % 3 === 0 ? '#38bdf8' : '#22d3ee'} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Sweeping Panoramic Canopy Ribs & Detailed Ceiling Structure */}
      <mesh position={[-1.72, 1.75, -2.05]} rotation={[0.46, 0.18, -0.32]}>
        <boxGeometry args={[0.1, 2.15, 0.12]} />
        <meshStandardMaterial color="#334155" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[1.72, 1.75, -2.05]} rotation={[0.46, -0.18, 0.32]}>
        <boxGeometry args={[0.1, 2.15, 0.12]} />
        <meshStandardMaterial color="#334155" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* Center-Top Canopy Spine */}
      <mesh position={[0, 2.52, -1.25]}>
        <boxGeometry args={[3.9, 0.14, 1.15]} />
        <meshStandardMaterial color="#182438" metalness={0.86} roughness={0.25} />
      </mesh>
      {/* Overhead Ceiling Switch & Light Strips */}
      {[-0.95, 0, 0.95].map((x, i) => (
        <mesh key={i} position={[x, 2.43, -1.2]}>
          <boxGeometry args={[0.48, 0.025, 0.22]} />
          <meshBasicMaterial color="#22d3ee" />
        </mesh>
      ))}

      {/* Large Curved Panoramic Glass Windshield */}
      <mesh position={[0, 1.68, -2.25]} rotation={[0.4, 0, 0]}>
        <cylinderGeometry args={[2.55, 2.65, 1.95, 32, 1, true, Math.PI * 0.72, Math.PI * 0.56]} />
        <meshPhysicalMaterial
          color="#062038"
          transparent
          opacity={0.11}
          roughness={0.04}
          metalness={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Wide Multi-Tiered Pilot Dashboard */}
      <mesh position={[0, 0.62, -1.85]} rotation={[-0.2, 0, 0]}>
        <boxGeometry args={[3.8, 0.44, 0.95]} />
        <meshStandardMaterial color="#0b1324" metalness={0.88} roughness={0.22} />
      </mesh>
      <mesh position={[0, 0.86, -1.96]} rotation={[-0.36, 0, 0]}>
        <boxGeometry args={[3.6, 0.18, 0.55]} />
        <meshStandardMaterial color="#162238" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Five Crisp Holographic & MFD Navigation Screens */}
      <mesh position={[0, 0.94, -1.68]} rotation={[-0.5, 0, 0]}>
        <planeGeometry args={[0.88, 0.42]} />
        <meshBasicMaterial map={centerMfdTex} />
      </mesh>
      <mesh position={[-0.88, 0.94, -1.62]} rotation={[-0.5, 0.16, 0]}>
        <planeGeometry args={[0.52, 0.34]} />
        <meshBasicMaterial map={navGridTex} />
      </mesh>
      <mesh position={[0.88, 0.94, -1.62]} rotation={[-0.5, -0.16, 0]}>
        <planeGeometry args={[0.52, 0.34]} />
        <meshBasicMaterial map={sideMfdTex} />
      </mesh>
      <mesh position={[-1.48, 0.92, -1.48]} rotation={[-0.5, 0.32, 0]}>
        <planeGeometry args={[0.42, 0.3]} />
        <meshBasicMaterial map={sideMfdTex} />
      </mesh>
      <mesh position={[1.48, 0.92, -1.48]} rotation={[-0.5, -0.32, 0]}>
        <planeGeometry args={[0.42, 0.3]} />
        <meshBasicMaterial map={navGridTex} />
      </mesh>

      {/* Central Floating Holographic Radar Ring */}
      <group position={[0, 1.18, -1.58]} rotation={[-0.18, 0, 0]}>
        <mesh ref={radarRef}>
          <ringGeometry args={[0.14, 0.165, 28]} />
          <meshBasicMaterial color="#22d3ee" transparent opacity={0.65} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* Pilot & Co-Pilot Seat Bolsters + Flight Control Sticks */}
      {[-0.65, 0.65].map((x, idx) => (
        <group key={idx} position={[x, 0.56, -0.78]}>
          <mesh>
            <boxGeometry args={[0.15, 0.12, 0.85]} />
            <meshStandardMaterial color="#1e293b" metalness={0.72} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.14, -0.28]} rotation={[0.22, 0, 0]}>
            <cylinderGeometry args={[0.028, 0.038, 0.28, 10]} />
            <meshStandardMaterial color="#334155" metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.27, -0.32]}>
            <sphereGeometry args={[0.044, 10, 10]} />
            <meshBasicMaterial color={flightActive ? '#fbbf24' : '#22d3ee'} />
          </mesh>
        </group>
      ))}

      {/* Center Floating Holographic Destination Panels (Inside 3D Cockpit for Desktop & Mobile) */}
      {showSelector && availableDestinations.length > 0 && (
        <>
          {availableDestinations.map((ev, idx) => {
            const xOffset = isPortrait ? 0 : idx === 0 ? -0.82 : 0.82;
            const yOffset = isPortrait ? (idx === 0 ? 1.72 : 1.24) : 1.46;
            const yaw = isPortrait ? 0 : idx === 0 ? 0.16 : -0.16;
            const cardScale = isPortrait ? 0.115 : 0.14;
            const ref = idx === 0 ? holoLeftRef : holoRightRef;
            return (
              <group
                key={ev.id}
                ref={ref}
                position={[xOffset, yOffset, -1.72]}
                rotation={[0, yaw, 0]}
              >
                <Html transform scale={cardScale} center zIndexRange={[50, 0]}>
                  <button
                    type="button"
                    className="cockpit-holo-float-card"
                    style={{
                      '--card-accent': ev.accent,
                      '--card-glow': ev.glow,
                    }}
                    onMouseEnter={() => soundEngine.playHover()}
                    onClick={() => {
                      soundEngine.playSelectDestination();
                      if (onSelectDestination) onSelectDestination(ev.id);
                    }}
                  >
                    <div className="cockpit-holo-float-thumb" style={{ background: ev.gradient }}>
                      <span>SECTOR {ev.code}</span>
                      <Sparkles size={13} color="#ffffff" />
                    </div>
                    <div className="cockpit-holo-float-name">{ev.title}</div>
                    <div className="cockpit-holo-float-sub">{ev.subtitle}</div>
                    <div className="cockpit-holo-float-action">
                      <span>SELECT &amp; LAUNCH</span>
                      <ArrowRight size={13} />
                    </div>
                  </button>
                </Html>
              </group>
            );
          })}
        </>
      )}
    </group>
  );
});
