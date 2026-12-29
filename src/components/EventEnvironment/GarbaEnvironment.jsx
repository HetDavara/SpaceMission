import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const OUTFIT_COLORS = ['#e11d48', '#f59e0b', '#10b981', '#2563eb', '#d946ef', '#ea580c', '#0ea5e9'];
const SKIN_TONES = ['#d99b78', '#c6865c', '#e6b08a', '#b5744a'];

function LawnTree({ position, scale = 1 }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 1.9, 0]} castShadow>
        <cylinderGeometry args={[0.22, 0.34, 3.8, 10]} />
        <meshStandardMaterial color="#4a3222" roughness={0.92} />
      </mesh>
      <mesh position={[0, 4.4, 0]} castShadow>
        <dodecahedronGeometry args={[1.95, 1]} />
        <meshStandardMaterial color="#164226" roughness={0.88} />
      </mesh>
      <mesh position={[0.7, 3.9, 0.5]} castShadow>
        <dodecahedronGeometry args={[1.3, 1]} />
        <meshStandardMaterial color="#1d5430" roughness={0.88} />
      </mesh>
    </group>
  );
}

function GarbaDancer({
  radius,
  angleOffset,
  speed,
  color,
  skinTone,
  scale,
  isMale,
  index,
}) {
  const groupRef = useRef();
  const torsoRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const angle = angleOffset + t * speed;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    if (groupRef.current) {
      const bounce = Math.abs(Math.sin(t * 4.4 + index * 0.6)) * 0.14;
      groupRef.current.position.set(x, bounce, z);
      groupRef.current.rotation.y = -angle + (index % 2 === 0 ? 0.38 : -0.38);
    }

    if (torsoRef.current) {
      torsoRef.current.rotation.y = Math.sin(t * 2.2 + index) * 0.22;
    }

    const clap = Math.sin(t * 4.4 + index * 0.75);
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z = 0.5 + clap * 0.42;
      leftArmRef.current.rotation.x = -0.45 + clap * 0.28;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z = -0.5 - clap * 0.42;
      rightArmRef.current.rotation.x = -0.45 - clap * 0.28;
    }
  });

  return (
    <group ref={groupRef} scale={scale}>
      {/* Legs / Feet */}
      <mesh position={[-0.1, 0.24, 0]}>
        <capsuleGeometry args={[0.055, 0.34, 6, 8]} />
        <meshStandardMaterial color={isMale ? '#f8fafc' : color} roughness={0.75} />
      </mesh>
      <mesh position={[0.1, 0.24, 0]}>
        <capsuleGeometry args={[0.055, 0.34, 6, 8]} />
        <meshStandardMaterial color={isMale ? '#f8fafc' : color} roughness={0.75} />
      </mesh>

      {/* Chaniya Choli Skirt OR Kediyu Tunic */}
      <mesh position={[0, isMale ? 0.72 : 0.58, 0]} castShadow>
        <coneGeometry args={[isMale ? 0.27 : 0.38, isMale ? 0.65 : 0.96, 14]} />
        <meshStandardMaterial color={color} roughness={0.58} />
      </mesh>

      {/* Upper Torso + Arms */}
      <group ref={torsoRef} position={[0, 1.05, 0]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.155, 0.185, 0.42, 12]} />
          <meshStandardMaterial color={isMale ? color : '#fef3c7'} roughness={0.62} />
        </mesh>
        {/* Dupatta / Sash Accent */}
        <mesh position={[0.06, 0.16, 0.14]} rotation={[0, 0, -0.45]}>
          <boxGeometry args={[0.08, 0.45, 0.04]} />
          <meshStandardMaterial color="#fbbf24" roughness={0.5} />
        </mesh>

        {/* Head */}
        <mesh position={[0, 0.48, 0]} castShadow>
          <sphereGeometry args={[0.135, 12, 12]} />
          <meshStandardMaterial color={skinTone} roughness={0.7} />
        </mesh>

        {/* Traditional Paghdi / Turban for some male dancers */}
        {isMale && index % 3 === 0 && (
          <mesh position={[0, 0.58, 0]} rotation={[0.1, 0, 0]}>
            <torusGeometry args={[0.11, 0.045, 8, 16]} rotation={[Math.PI / 2, 0, 0]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.55} />
          </mesh>
        )}

        {/* Left Arm + Dandiya Stick */}
        <group ref={leftArmRef} position={[-0.21, 0.25, 0]}>
          <mesh position={[0, -0.16, 0.07]}>
            <cylinderGeometry args={[0.038, 0.035, 0.36, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh position={[0, -0.32, 0.23]} rotation={[Math.PI / 3, 0, 0]}>
            <cylinderGeometry args={[0.017, 0.017, 0.44, 8]} />
            <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={0.4} />
          </mesh>
        </group>

        {/* Right Arm + Dandiya Stick */}
        <group ref={rightArmRef} position={[0.21, 0.25, 0]}>
          <mesh position={[0, -0.16, 0.07]}>
            <cylinderGeometry args={[0.038, 0.035, 0.36, 8]} />
            <meshStandardMaterial color={color} />
          </mesh>
          <mesh position={[0, -0.32, 0.23]} rotation={[Math.PI / 3, 0, 0]}>
            <cylinderGeometry args={[0.017, 0.017, 0.44, 8]} />
            <meshStandardMaterial color="#ec4899" emissive="#ec4899" emissiveIntensity={0.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function FestivalEntrancePavilion({ bannerTex }) {
  const toranLights = useMemo(() => {
    const pts = [];
    for (let i = -8; i <= 8; i++) {
      const x = i * 0.52;
      const y = 5.45 - Math.pow(x / 4.5, 2) * 0.85;
      pts.push([x, y, 0.32]);
    }
    return pts;
  }, []);

  return (
    <group position={[0, 0, 19]}>
      {[-4.4, 4.4].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          <mesh position={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[1.15, 0.7, 1.15]} />
            <meshStandardMaterial color="#78350f" roughness={0.7} />
          </mesh>
          <mesh position={[0, 2.8, 0]} castShadow>
            <cylinderGeometry args={[0.38, 0.46, 4.4, 16]} />
            <meshStandardMaterial color="#9f1239" roughness={0.55} />
          </mesh>
          {[1.3, 2.1, 2.9, 3.7].map((gy, gIdx) => (
            <mesh key={gIdx} position={[0, gy, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.45, 0.09, 8, 18]} />
              <meshStandardMaterial
                color={gIdx % 2 === 0 ? '#f59e0b' : '#fbbf24'}
                emissive="#d97706"
                emissiveIntensity={0.28}
              />
            </mesh>
          ))}
          <mesh position={[0, 5.15, 0]} castShadow>
            <boxGeometry args={[1.05, 0.35, 1.05]} />
            <meshStandardMaterial color="#d4af37" metalness={0.75} roughness={0.25} />
          </mesh>
          <mesh position={[0, 5.65, 0]}>
            <sphereGeometry args={[0.28, 14, 14]} />
            <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
          </mesh>
          <pointLight position={[0, 4.6, 0.6]} color="#fbbf24" intensity={8} distance={14} />
        </group>
      ))}

      <mesh position={[0, 5.2, 0]}>
        <torusGeometry args={[4.4, 0.24, 12, 32, Math.PI]} />
        <meshStandardMaterial color="#881337" roughness={0.45} />
      </mesh>

      <mesh position={[0, 5.75, 0.12]}>
        <boxGeometry args={[6.4, 1.25, 0.18]} />
        <meshStandardMaterial color="#4c0519" roughness={0.4} />
      </mesh>
      <mesh position={[0, 5.75, 0.23]}>
        <planeGeometry args={[6.1, 1.08]} />
        <meshBasicMaterial map={bannerTex} />
      </mesh>

      {toranLights.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshBasicMaterial color={idx % 2 === 0 ? '#fde047' : '#fb7185'} />
        </mesh>
      ))}

      {[-6.2, 6.2].map((lx, i) => (
        <group key={i} position={[lx, 0, 1.2]}>
          <mesh position={[0, 0.75, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.36, 1.5, 12]} />
            <meshStandardMaterial color="#7c2d12" roughness={0.7} />
          </mesh>
          <mesh position={[0, 1.65, 0]}>
            <octahedronGeometry args={[0.22, 0]} />
            <meshBasicMaterial color="#fde047" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Outdoor BVM college lawn transformed into a vibrant Gujarati Garba & Dandiya Night
 * with textured lawn, pathways, surrounding illuminated trees, real warm golden lighting,
 * and diverse animated Garba dancers.
 */
export function GarbaEnvironment() {
  const spot1Ref = useRef();
  const spot2Ref = useRef();

  const { stageLedTex, entranceBannerTex, lawnTex } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#7c2d12');
    grad.addColorStop(0.5, '#be185d');
    grad.addColorStop(1, '#d97706');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, 488, 232);
    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 46px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('UDAAN 2027', 256, 106);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 34px sans-serif';
    ctx.fillText('GARBA & DANDIYA NIGHT', 256, 162);
    ctx.fillStyle = '#fbcfe8';
    ctx.font = '500 18px sans-serif';
    ctx.fillText('BVM CENTRAL LAWN • NAVRATRI CELEBRATION', 256, 206);

    const b = document.createElement('canvas');
    b.width = 512;
    b.height = 128;
    const bCtx = b.getContext('2d');
    const bGrad = bCtx.createLinearGradient(0, 0, 512, 0);
    bGrad.addColorStop(0, '#701a75');
    bGrad.addColorStop(0.5, '#9f1239');
    bGrad.addColorStop(1, '#9a3412');
    bCtx.fillStyle = bGrad;
    bCtx.fillRect(0, 0, 512, 128);
    bCtx.strokeStyle = '#fbbf24';
    bCtx.lineWidth = 5;
    bCtx.strokeRect(8, 8, 496, 112);
    bCtx.fillStyle = '#fef3c7';
    bCtx.font = 'bold 34px Georgia, serif';
    bCtx.textAlign = 'center';
    bCtx.fillText('UDAAN • GARBA NIGHT', 256, 62);
    bCtx.fillStyle = '#fde047';
    bCtx.font = '600 18px sans-serif';
    bCtx.fillText('WELCOME TO BVM NAVRATRI UTSAV', 256, 98);

    const g = document.createElement('canvas');
    g.width = 256;
    g.height = 256;
    const gCtx = g.getContext('2d');
    gCtx.fillStyle = '#12361f';
    gCtx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2400; i++) {
      gCtx.fillStyle = Math.random() > 0.5 ? 'rgba(30, 88, 45, 0.42)' : 'rgba(12, 38, 20, 0.42)';
      gCtx.fillRect(Math.random() * 256, Math.random() * 256, 3, 5);
    }
    const gTex = new THREE.CanvasTexture(g);
    gTex.wrapS = THREE.RepeatWrapping;
    gTex.wrapT = THREE.RepeatWrapping;
    gTex.repeat.set(22, 22);

    return {
      stageLedTex: new THREE.CanvasTexture(c),
      entranceBannerTex: new THREE.CanvasTexture(b),
      lawnTex: gTex,
    };
  }, []);

  const dancers = useMemo(() => {
    const list = [];
    const rings = [
      { radius: 4.5, count: 10, speed: 0.32 },
      { radius: 7.8, count: 16, speed: -0.24 },
      { radius: 11.2, count: 22, speed: 0.18 },
    ];
    let idx = 0;
    rings.forEach((ring) => {
      for (let i = 0; i < ring.count; i++) {
        list.push({
          id: idx,
          radius: ring.radius,
          angleOffset: (i / ring.count) * Math.PI * 2,
          speed: ring.speed,
          color: OUTFIT_COLORS[(idx * 3 + i) % OUTFIT_COLORS.length],
          skinTone: SKIN_TONES[idx % SKIN_TONES.length],
          scale: 0.92 + (idx % 5) * 0.04,
          isMale: idx % 2 === 1,
        });
        idx++;
      }
    });
    return list;
  }, []);

  const fairyStrings = useMemo(() => {
    const strings = [];
    const strands = 16;
    for (let s = 0; s < strands; s++) {
      const ang = (s / strands) * Math.PI * 2;
      const bulbs = [];
      for (let b = 1; b <= 7; b++) {
        const r = b * 2.25;
        const sag = Math.sin((b / 7) * Math.PI) * 1.15;
        bulbs.push([Math.cos(ang) * r, 7.8 - sag, Math.sin(ang) * r]);
      }
      strings.push(bulbs);
    }
    return strings;
  }, []);

  const treePositions = [
    [-22, 0, -12],
    [22, 0, -12],
    [-23, 0, 0],
    [23, 0, 0],
    [-22, 0, 12],
    [22, 0, 12],
    [20, 0, 22],
  ];

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (spot1Ref.current) spot1Ref.current.rotation.z = Math.sin(t * 1.1) * 0.45;
    if (spot2Ref.current) spot2Ref.current.rotation.z = -Math.sin(t * 1.1) * 0.45;
  });

  return (
    <group>
      {/* Textured Night Lawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[130, 130]} />
        <meshStandardMaterial map={lawnTex} roughness={0.92} />
      </mesh>

      {/* Event Entrance Pathway */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 22]} receiveShadow>
        <planeGeometry args={[7.2, 16]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>

      {/* Reflective Central Garba Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} receiveShadow>
        <circleGeometry args={[14.5, 48]} />
        <meshStandardMaterial color="#1f2937" metalness={0.52} roughness={0.14} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[14.3, 14.7, 48]} />
        <meshBasicMaterial color="#f59e0b" />
      </mesh>

      {/* Central Mandap / Pole */}
      <mesh position={[0, 4.2, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.35, 8.4, 14]} />
        <meshStandardMaterial color="#b45309" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, 8.5, 0]}>
        <sphereGeometry args={[0.55, 16, 16]} />
        <meshBasicMaterial color="#fde047" />
      </mesh>
      <pointLight position={[0, 8.2, 0]} color="#fbbf24" intensity={26} distance={38} />

      {/* Real Illuminating Canopy & Full-Lawn Lights */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((q) => {
        const ang = (q / 8) * Math.PI * 2;
        const radius = q % 2 === 0 ? 10 : 18;
        const lx = Math.cos(ang) * radius;
        const lz = Math.sin(ang) * radius;
        return (
          <group key={q}>
            <pointLight
              position={[lx, 5.8, lz]}
              color={q % 3 === 0 ? '#fde047' : q % 3 === 1 ? '#fb923c' : '#f43f5e'}
              intensity={14}
              distance={26}
            />
            {/* Soft Light Pool on Lawn */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[lx, 0.015, lz]}>
              <circleGeometry args={[4.2, 24]} />
              <meshBasicMaterial
                color={q % 2 === 0 ? '#fbbf24' : '#fb7185'}
                transparent
                opacity={0.08}
              />
            </mesh>
          </group>
        );
      })}

      {/* Pathway Decorative Bollard Lights */}
      {[-3.4, 3.4].map((px) =>
        [15, 19, 23, 27].map((pz) => (
          <group key={`${px}_${pz}`} position={[px, 0, pz]}>
            <mesh position={[0, 0.65, 0]}>
              <cylinderGeometry args={[0.08, 0.1, 1.3, 8]} />
              <meshStandardMaterial color="#451a03" />
            </mesh>
            <mesh position={[0, 1.35, 0]}>
              <sphereGeometry args={[0.16, 10, 10]} />
              <meshBasicMaterial color="#fde047" />
            </mesh>
            <pointLight position={[0, 1.5, 0]} color="#fbbf24" intensity={4.5} distance={9} />
          </group>
        ))
      )}

      {/* String Lights Between Outer Trees */}
      {[-12, 0, 12].map((zPos, idx) => (
        <group key={idx}>
          {[-18, -12, -6, 6, 12, 18].map((xPos, bIdx) => (
            <mesh key={bIdx} position={[xPos, 5.2 - Math.abs(xPos) * 0.03, zPos]}>
              <sphereGeometry args={[0.1, 8, 8]} />
              <meshBasicMaterial color={(idx + bIdx) % 2 === 0 ? '#fde047' : '#fb7185'} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Warm Golden Fairy Light Canopy */}
      {fairyStrings.map((bulbs, sIdx) => (
        <group key={sIdx}>
          {bulbs.map((pos, bIdx) => (
            <mesh key={bIdx} position={pos}>
              <sphereGeometry args={[0.11, 8, 8]} />
              <meshBasicMaterial color={bIdx % 2 === 0 ? '#fde047' : '#fb923c'} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Decorative Perimeter Poles with Hanging Lanterns */}
      {Array.from({ length: 12 }).map((_, i) => {
        const ang = (i / 12) * Math.PI * 2;
        return (
          <group key={i} position={[Math.cos(ang) * 16, 0, Math.sin(ang) * 16]}>
            <mesh position={[0, 3.5, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.12, 7, 10]} />
              <meshStandardMaterial color="#78350f" />
            </mesh>
            <mesh position={[0, 6.8, 0]}>
              <sphereGeometry args={[0.2, 10, 10]} />
              <meshBasicMaterial color={i % 2 === 0 ? '#fbbf24' : '#f43f5e'} />
            </mesh>
          </group>
        );
      })}

      {/* Surrounding Lawn Trees */}
      {treePositions.map((pos, idx) => (
        <LawnTree key={idx} position={pos} scale={0.9 + (idx % 3) * 0.15} />
      ))}

      {/* Grand Garba Stage */}
      <group position={[0, 0, -18]}>
        <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
          <boxGeometry args={[18, 1.5, 7]} />
          <meshStandardMaterial color="#1e1b4b" roughness={0.55} />
        </mesh>
        <mesh position={[0, 4.3, -2.5]}>
          <boxGeometry args={[13.6, 5.4, 0.35]} />
          <meshStandardMaterial color="#090d16" />
        </mesh>
        <mesh position={[0, 4.3, -2.3]}>
          <planeGeometry args={[13, 4.9]} />
          <meshBasicMaterial map={stageLedTex} />
        </mesh>
        <mesh position={[-7.5, 4.5, 1.5]}>
          <boxGeometry args={[0.45, 7.5, 0.45]} />
          <meshStandardMaterial color="#475569" metalness={0.8} />
        </mesh>
        <mesh position={[7.5, 4.5, 1.5]}>
          <boxGeometry args={[0.45, 7.5, 0.45]} />
          <meshStandardMaterial color="#475569" metalness={0.8} />
        </mesh>
        <mesh position={[0, 8.2, 1.5]}>
          <boxGeometry args={[15.5, 0.45, 0.45]} />
          <meshStandardMaterial color="#475569" metalness={0.8} />
        </mesh>

        <group ref={spot1Ref} position={[-5, 8.0, 1.5]}>
          <mesh position={[0, -4.5, 3]} rotation={[0.45, 0, 0]}>
            <coneGeometry args={[2.2, 10, 16, 1, true]} />
            <meshBasicMaterial color="#ec4899" transparent opacity={0.15} side={THREE.DoubleSide} />
          </mesh>
        </group>
        <group ref={spot2Ref} position={[5, 8.0, 1.5]}>
          <mesh position={[0, -4.5, 3]} rotation={[0.45, 0, 0]}>
            <coneGeometry args={[2.2, 10, 16, 1, true]} />
            <meshBasicMaterial color="#f59e0b" transparent opacity={0.15} side={THREE.DoubleSide} />
          </mesh>
        </group>
        <pointLight position={[0, 6.5, 2]} color="#f43f5e" intensity={20} distance={30} />
      </group>

      {/* Ornate Gujarati Festival Entrance Pavilion */}
      <FestivalEntrancePavilion bannerTex={entranceBannerTex} />

      {/* Concentric Garba & Dandiya Dancers */}
      {dancers.map((d) => (
        <GarbaDancer
          key={d.id}
          index={d.id}
          radius={d.radius}
          angleOffset={d.angleOffset}
          speed={d.speed}
          color={d.color}
          skinTone={d.skinTone}
          scale={d.scale}
          isMale={d.isMale}
        />
      ))}
    </group>
  );
}
