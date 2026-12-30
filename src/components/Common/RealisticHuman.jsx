import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

let sharedFabricTex = null;
function getFabricTexture() {
  if (sharedFabricTex) return sharedFabricTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(0,0,0,0.06)';
  for (let y = 0; y < 128; y += 4) ctx.fillRect(0, y, 128, 1);
  for (let x = 0; x < 128; x += 4) ctx.fillRect(x, 0, 1, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  sharedFabricTex = tex;
  return tex;
}

let sharedHairTex = null;
function getHairTexture() {
  if (sharedHairTex) return sharedHairTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 128);
  for (let x = 0; x < 128; x += 2) {
    ctx.fillStyle = x % 4 === 0 ? 'rgba(0,0,0,0.18)' : 'rgba(255,255,255,0.1)';
    ctx.fillRect(x, 0, 1, 128);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  sharedHairTex = tex;
  return tex;
}

const materialCache = new Map();
function getCachedMaterial(key, factory) {
  if (materialCache.has(key)) return materialCache.get(key);
  const mat = factory();
  materialCache.set(key, mat);
  return mat;
}
const faceTexCache = new Map();
function getUniqueFaceTexture(skinTone, hairColor, faceSeed, gender, isGarba) {
  const variant = faceSeed % 8;
  const key = `${skinTone}_${hairColor}_${variant}_${gender}_${isGarba ? 1 : 0}`;
  if (faceTexCache.has(key)) return faceTexCache.get(key);

  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Base skin tone + natural cheek & forehead shading
  ctx.fillStyle = skinTone;
  ctx.fillRect(0, 0, 256, 256);

  const cheekGlow = ctx.createRadialGradient(128, 140, 14, 128, 140, 88);
  cheekGlow.addColorStop(0, `rgba(215, 115, 95, ${0.12 + (variant % 3) * 0.04})`);
  cheekGlow.addColorStop(1, 'rgba(215, 115, 95, 0)');
  ctx.fillStyle = cheekGlow;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle nose bridge & nostril shadow
  const noseW = 8 + (variant % 4);
  ctx.fillStyle = 'rgba(85, 42, 28, 0.14)';
  ctx.fillRect(128 - noseW / 2, 108, noseW, 34);

  // Varied natural lips & slight smile
  const lipW = 13 + (variant % 5);
  ctx.fillStyle = gender === 'female' ? 'rgba(175, 72, 82, 0.72)' : 'rgba(155, 82, 78, 0.58)';
  ctx.beginPath();
  ctx.ellipse(128, 166, lipW, 4.5 + (variant % 2), 0, 0, Math.PI * 2);
  ctx.fill();

  // Varied eyebrow arch & thickness
  ctx.strokeStyle = hairColor;
  ctx.lineWidth = gender === 'male' ? 3.8 + (variant % 2) : 2.6 + (variant % 2) * 0.6;
  ctx.lineCap = 'round';
  const browLift = (variant % 3) * 2.5;
  ctx.beginPath();
  ctx.moveTo(91, 105);
  ctx.quadraticCurveTo(106, 97 - browLift, 118, 103);
  ctx.moveTo(138, 103);
  ctx.quadraticCurveTo(150, 97 - browLift, 165, 105);
  ctx.stroke();

  // Varied male facial hair (mustache / light beard / clean)
  if (gender === 'male' && variant % 3 === 1) {
    ctx.strokeStyle = hairColor;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(114, 155);
    ctx.quadraticCurveTo(128, 150, 142, 155);
    ctx.stroke();
  } else if (gender === 'male' && variant % 3 === 2) {
    ctx.fillStyle = 'rgba(25, 20, 18, 0.2)';
    ctx.beginPath();
    ctx.arc(128, 174, 24, 0.15, Math.PI - 0.15);
    ctx.fill();
  }

  // Traditional Bindi for female Garba participants
  if (gender === 'female' && isGarba) {
    ctx.fillStyle = variant % 2 === 0 ? '#dc2626' : '#f59e0b';
    ctx.beginPath();
    ctx.arc(128, 96, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  faceTexCache.set(key, tex);
  return tex;
}

let sharedHeadGeo = null;
let sharedTorsoMaleGeo = null;
let sharedTorsoFemaleGeo = null;
let sharedLegGeo = null;
let sharedArmGeo = null;
let sharedGirlBackHairGeo = null;
let sharedChaniyaGeo = null;
let sharedChaniyaBorderGeo = null;
let sharedDupattaGeo = null;

function getAnatomicalGeometries() {
  if (!sharedHeadGeo) {
    const hPts = [
      new THREE.Vector2(0.046, -0.14),
      new THREE.Vector2(0.042, -0.09),
      new THREE.Vector2(0.068, -0.055),
      new THREE.Vector2(0.088, 0.0),
      new THREE.Vector2(0.092, 0.055),
      new THREE.Vector2(0.082, 0.105),
      new THREE.Vector2(0.045, 0.135),
      new THREE.Vector2(0.0, 0.145),
    ];
    sharedHeadGeo = new THREE.LatheGeometry(hPts, 28);
    // Rotate Math.PI so UV center (u=0.5) faces +Z (front) and seam is hidden at -Z (back)
    sharedHeadGeo.rotateY(Math.PI);
  }

  if (!sharedTorsoMaleGeo) {
    const mPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.125, 0.02),
      new THREE.Vector2(0.118, 0.12),
      new THREE.Vector2(0.148, 0.28),
      new THREE.Vector2(0.165, 0.39),
      new THREE.Vector2(0.135, 0.45),
      new THREE.Vector2(0.05, 0.47),
      new THREE.Vector2(0.0, 0.47),
    ];
    sharedTorsoMaleGeo = new THREE.LatheGeometry(mPts, 24);
  }

  if (!sharedTorsoFemaleGeo) {
    const fPts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.125, 0.02),
      new THREE.Vector2(0.102, 0.14),
      new THREE.Vector2(0.134, 0.29),
      new THREE.Vector2(0.142, 0.38),
      new THREE.Vector2(0.115, 0.44),
      new THREE.Vector2(0.046, 0.47),
      new THREE.Vector2(0.0, 0.47),
    ];
    sharedTorsoFemaleGeo = new THREE.LatheGeometry(fPts, 24);
  }

  if (!sharedLegGeo) {
    const lPts = [
      new THREE.Vector2(0.058, 0.0),
      new THREE.Vector2(0.062, -0.08),
      new THREE.Vector2(0.052, -0.22),
      new THREE.Vector2(0.045, -0.36),
      new THREE.Vector2(0.036, -0.42),
    ];
    sharedLegGeo = new THREE.LatheGeometry(lPts, 16);
  }

  if (!sharedArmGeo) {
    const aPts = [
      new THREE.Vector2(0.042, 0.0),
      new THREE.Vector2(0.04, -0.08),
      new THREE.Vector2(0.034, -0.18),
      new THREE.Vector2(0.026, -0.25),
    ];
    sharedArmGeo = new THREE.LatheGeometry(aPts, 14);
  }

  if (!sharedGirlBackHairGeo) {
    // V-shaped sleek long hair cascade matching Reference Photo 1
    const shape = new THREE.Shape();
    shape.moveTo(-0.095, 0.06);
    shape.lineTo(0.095, 0.06);
    shape.quadraticCurveTo(0.11, -0.15, 0.082, -0.34);
    shape.lineTo(0.0, -0.49);
    shape.lineTo(-0.082, -0.34);
    shape.quadraticCurveTo(-0.11, -0.15, -0.095, 0.06);

    sharedGirlBackHairGeo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.038,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 3,
    });
  }

  if (!sharedChaniyaGeo) {
    // Full-length flowing Gujarati Chaniya (lehenga) covering legs cleanly to shoes
    const cPts = [
      new THREE.Vector2(0.115, 0.04),
      new THREE.Vector2(0.148, -0.08),
      new THREE.Vector2(0.21, -0.26),
      new THREE.Vector2(0.285, -0.5),
      new THREE.Vector2(0.355, -0.74),
      new THREE.Vector2(0.375, -0.84),
    ];
    sharedChaniyaGeo = new THREE.LatheGeometry(cPts, 32);
  }

  if (!sharedChaniyaBorderGeo) {
    const bPts = [
      new THREE.Vector2(0.356, -0.745),
      new THREE.Vector2(0.377, -0.845),
    ];
    sharedChaniyaBorderGeo = new THREE.LatheGeometry(bPts, 32);
  }

  if (!sharedDupattaGeo) {
    // Smooth thin cloth ribbon draped from left waist -> across chest -> over right shoulder -> down back
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.13, 0.06, 0.06),
      new THREE.Vector3(-0.08, 0.17, 0.115),
      new THREE.Vector3(0.02, 0.29, 0.125),
      new THREE.Vector3(0.11, 0.42, 0.075),
      new THREE.Vector3(0.125, 0.45, -0.02),
      new THREE.Vector3(0.09, 0.34, -0.105),
      new THREE.Vector3(0.04, 0.14, -0.115),
      new THREE.Vector3(0.01, -0.08, -0.13),
    ]);
    sharedDupattaGeo = new THREE.TubeGeometry(curve, 32, 0.036, 8, false);
    sharedDupattaGeo.scale(1.15, 1, 0.38); // Flatten tube into thin realistic cloth drape
  }

  return {
    headGeo: sharedHeadGeo,
    torsoGeo: { male: sharedTorsoMaleGeo, female: sharedTorsoFemaleGeo },
    legGeo: sharedLegGeo,
    armGeo: sharedArmGeo,
    girlBackHairGeo: sharedGirlBackHairGeo,
    chaniyaGeo: sharedChaniyaGeo,
    chaniyaBorderGeo: sharedChaniyaBorderGeo,
    dupattaGeo: sharedDupattaGeo,
  };
}

function SculptedHair({ gender, styleIndex, material, girlBackHairGeo }) {
  if (gender === 'female') {
    const isBun = styleIndex % 4 === 3;
    return (
      <group>
        {/* Full Crown Coverage (reaches y = 0.160 > skull top 0.145) */}
        <mesh position={[0, 0.056, -0.01]} scale={[0.94, 1.0, 1.0]} castShadow material={material}>
          <sphereGeometry args={[0.104, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.64]} />
        </mesh>
        {isBun ? (
          <mesh position={[0, -0.01, -0.088]} scale={[0.9, 0.9, 0.8]} castShadow material={material}>
            <sphereGeometry args={[0.045, 14, 14]} />
          </mesh>
        ) : (
          <>
            <mesh
              geometry={girlBackHairGeo}
              position={[0, 0.02, -0.105]}
              rotation={[0.06, 0, 0]}
              castShadow
              material={material}
            />
            <mesh position={[-0.08, -0.045, 0.005]} rotation={[0, 0, 0.1]} material={material}>
              <capsuleGeometry args={[0.02, 0.14, 6, 8]} />
            </mesh>
            <mesh position={[0.08, -0.045, 0.005]} rotation={[0, 0, -0.1]} material={material}>
              <capsuleGeometry args={[0.02, 0.14, 6, 8]} />
            </mesh>
          </>
        )}
      </group>
    );
  }

  // Boys' Hair with full crown coverage + swept-back pompadour volume
  return (
    <group>
      <mesh position={[0, 0.058, -0.012]} scale={[0.93, 1.0, 1.0]} castShadow material={material}>
        <sphereGeometry args={[0.103, 22, 18, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
      </mesh>
      <mesh position={[0, 0.106, 0.022]} rotation={[-0.28, 0, 0]} scale={[0.92, 0.48, 0.88]} castShadow material={material}>
        <sphereGeometry args={[0.072, 16, 12]} />
      </mesh>
      <mesh position={[-0.018, 0.114, 0.036]} rotation={[-0.18, 0.15, 0.1]} scale={[0.88, 0.36, 0.72]} material={material}>
        <sphereGeometry args={[0.06, 12, 10]} />
      </mesh>
    </group>
  );
}

/**
 * Anatomical human character with unique per-person facial features,
 * multi-layered fibrous hairstyles, seamless LatheGeometry head & torso,
 * and authentic Gujarati Garba & Dandiya choreography.
 */
export function RealisticHuman({
  position = [0, 0, 0],
  rotationY = 0,
  scale = 1,
  gender = 'male',
  skinTone = '#d59c7a',
  hairColor = '#1c1614',
  hairStyle = 0,
  faceSeed = 0,
  topColor = '#1e3a8a',
  bottomColor = '#1e293b',
  outfitType = 'casual',
  mode = 'stand',
  walkAxis = 'z',
  walkRange = 0,
  walkSpeed = 0.4,
  phaseOffset = 0,
  propType = 'none',
  propColor = '#fbbf24',
}) {
  const rootRef = useRef();
  const torsoRef = useRef();
  const headRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftForearmRef = useRef();
  const rightForearmRef = useRef();
  const leftLegRef = useRef();
  const rightLegRef = useRef();
  const leftKneeRef = useRef();
  const rightKneeRef = useRef();

  const fabricTex = useMemo(() => getFabricTexture(), []);
  const hairTex = useMemo(() => getHairTexture(), []);
  const faceTex = useMemo(
    () => getUniqueFaceTexture(skinTone, hairColor, faceSeed, gender, mode === 'garba'),
    [skinTone, hairColor, faceSeed, gender, mode]
  );
  const {
    headGeo,
    torsoGeo,
    legGeo,
    armGeo,
    girlBackHairGeo,
    chaniyaGeo,
    chaniyaBorderGeo,
    dupattaGeo,
  } = useMemo(() => getAnatomicalGeometries(), []);

  const eyeColor = useMemo(() => {
    const palette = ['#1c1917', '#3b2314', '#292524', '#451a03'];
    return palette[faceSeed % palette.length];
  }, [faceSeed]);

  const materials = useMemo(() => {
    const faceKey = `face_${skinTone}_${hairColor}_${faceSeed % 8}_${gender}_${mode === 'garba' ? 1 : 0}`;
    return {
      skin: getCachedMaterial(`skin_${skinTone}`, () =>
        new THREE.MeshStandardMaterial({
          color: skinTone,
          roughness: 0.62,
          metalness: 0.0,
        })
      ),
      faceSkin: getCachedMaterial(faceKey, () =>
        new THREE.MeshStandardMaterial({
          map: faceTex,
          roughness: 0.6,
          metalness: 0.0,
        })
      ),
      hair: getCachedMaterial(`hair_${hairColor}`, () =>
        new THREE.MeshStandardMaterial({
          color: hairColor,
          map: hairTex,
          roughness: 0.8,
          metalness: 0.05,
        })
      ),
      top: getCachedMaterial(`top_${topColor}`, () =>
        new THREE.MeshStandardMaterial({
          color: topColor,
          map: fabricTex,
          roughness: 0.84,
        })
      ),
      bottom: getCachedMaterial(`bot_${bottomColor}`, () =>
        new THREE.MeshStandardMaterial({
          color: bottomColor,
          map: fabricTex,
          roughness: 0.86,
        })
      ),
      shoe: getCachedMaterial('shoe_dark', () =>
        new THREE.MeshStandardMaterial({
          color: '#111827',
          roughness: 0.55,
          metalness: 0.1,
        })
      ),
    };
  }, [skinTone, hairColor, topColor, bottomColor, fabricTex, hairTex, faceTex, faceSeed, gender, mode]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const p = t * 4.2 + phaseOffset;

    if (mode === 'walk' && rootRef.current && walkRange > 0.1) {
      const cycle = Math.sin(t * walkSpeed + phaseOffset);
      const dir = Math.cos(t * walkSpeed + phaseOffset) >= 0 ? 1 : -1;
      if (walkAxis === 'z') {
        rootRef.current.position.z = position[2] + cycle * walkRange;
        rootRef.current.rotation.y = dir > 0 ? 0 : Math.PI;
      } else {
        rootRef.current.position.x = position[0] + cycle * walkRange;
        rootRef.current.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      }

      const w = t * walkSpeed * 6.5 + phaseOffset;
      const legSwing = Math.sin(w) * 0.44;
      if (leftLegRef.current) leftLegRef.current.rotation.x = legSwing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -legSwing;
      if (leftKneeRef.current) leftKneeRef.current.rotation.x = Math.max(0.05, Math.sin(w - 0.5) * 0.5);
      if (rightKneeRef.current) rightKneeRef.current.rotation.x = Math.max(0.05, Math.sin(w + Math.PI - 0.5) * 0.5);
      if (leftArmRef.current) leftArmRef.current.rotation.x = -legSwing * 0.65;
      if (rightArmRef.current) rightArmRef.current.rotation.x = legSwing * 0.65;
      if (leftForearmRef.current) leftForearmRef.current.rotation.x = -0.25;
      if (rightForearmRef.current) rightForearmRef.current.rotation.x = -0.25;
    } else if (mode === 'garba') {
      // Authentic Gujarati Garba 3-step & Dandiya Raas choreography
      const beat = t * 3.8 + phaseOffset;
      const stepBounce = Math.abs(Math.sin(beat)) * 0.085;
      const sway = Math.sin(beat * 0.5);

      if (rootRef.current) {
        rootRef.current.position.y = position[1] + stepBounce;
        rootRef.current.rotation.z = sway * 0.04;
      }
      if (torsoRef.current) {
        torsoRef.current.rotation.y = sway * 0.36; // Graceful Garba twist
        torsoRef.current.rotation.x = 0.05 + Math.abs(sway) * 0.04;
      }
      if (headRef.current) {
        headRef.current.rotation.y = -sway * 0.16;
      }
      // Footwork step & knee dip
      if (leftLegRef.current) leftLegRef.current.rotation.x = Math.sin(beat) * 0.32;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -Math.sin(beat) * 0.32;
      if (leftKneeRef.current) leftKneeRef.current.rotation.x = Math.max(0.08, Math.cos(beat) * 0.42);
      if (rightKneeRef.current) rightKneeRef.current.rotation.x = Math.max(0.08, -Math.cos(beat) * 0.42);

      // Sweeping Dandiya Raas cross-tap arms
      const cross = Math.sin(beat);
      if (leftArmRef.current) {
        leftArmRef.current.rotation.z = 0.52 + cross * 0.45;
        leftArmRef.current.rotation.x = -0.58 + cross * 0.32;
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.z = -0.52 - cross * 0.45;
        rightArmRef.current.rotation.x = -0.58 - cross * 0.32;
      }
      if (leftForearmRef.current) leftForearmRef.current.rotation.x = -0.65;
      if (rightForearmRef.current) rightForearmRef.current.rotation.x = -0.65;
    } else if (mode === 'cheer' || mode === 'clap') {
      if (rootRef.current) {
        const bounce = mode === 'cheer' ? Math.max(0, Math.sin(p * 1.15)) * 0.1 : Math.sin(p * 0.5) * 0.02;
        rootRef.current.position.y = position[1] + bounce;
      }
      if (headRef.current) {
        headRef.current.rotation.y = Math.sin(t * 1.2 + phaseOffset) * 0.14;
      }
      if (mode === 'clap' && leftArmRef.current && rightArmRef.current) {
        const c = Math.sin(t * 6.5 + phaseOffset) * 0.22;
        leftArmRef.current.rotation.x = -0.65;
        rightArmRef.current.rotation.x = -0.65;
        leftArmRef.current.rotation.z = -0.3 + c;
        rightArmRef.current.rotation.z = 0.3 - c;
      } else if (leftArmRef.current && rightArmRef.current) {
        leftArmRef.current.rotation.x = -0.15;
        rightArmRef.current.rotation.x = -0.85 + Math.sin(p) * 0.28;
      }
    } else {
      if (torsoRef.current) {
        torsoRef.current.rotation.x = Math.sin(t * 1.8 + phaseOffset) * 0.014;
      }
      if (headRef.current) {
        headRef.current.rotation.y = Math.sin(t * 0.8 + phaseOffset) * 0.18;
      }
      if (leftArmRef.current) leftArmRef.current.rotation.x = -0.05;
      if (rightArmRef.current) rightArmRef.current.rotation.x = -0.05;
    }
  });

  const shoulderHalf = gender === 'female' ? 0.16 : 0.19;

  return (
    <group ref={rootRef} position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <group position={[0, 0.9, 0]}>
        {outfitType === 'chaniya' ? (
          <group>
            {/* Full-Length Flowing Gujarati Chaniya Skirt + Golden Zari Hem (Covers Legs) */}
            <mesh geometry={chaniyaGeo} castShadow receiveShadow>
              <meshPhysicalMaterial
                color={bottomColor}
                map={fabricTex}
                bumpMap={fabricTex}
                bumpScale={0.016}
                roughness={0.82}
                sheen={0.35}
                side={THREE.DoubleSide}
              />
            </mesh>
            <mesh geometry={chaniyaBorderGeo}>
              <meshStandardMaterial color="#f59e0b" metalness={0.38} roughness={0.36} side={THREE.DoubleSide} />
            </mesh>
            {/* Mojari / Footwear Peeking at Bottom */}
            {[-0.09, 0.09].map((sx, i) => (
              <mesh key={i} position={[sx, -0.84, 0.05]} rotation={[Math.PI / 2, 0, 0]} scale={[0.92, 1.38, 0.62]} material={materials.shoe}>
                <capsuleGeometry args={[0.044, 0.075, 6, 12]} />
              </mesh>
            ))}
          </group>
        ) : outfitType === 'kediyu' ? (
          <mesh position={[0, -0.18, 0]} castShadow receiveShadow material={materials.top}>
            <coneGeometry args={[0.25, 0.52, 18]} />
          </mesh>
        ) : (
          <mesh scale={[1.15, 0.72, 0.85]} castShadow material={materials.bottom}>
            <sphereGeometry args={[0.125, 16, 14]} />
          </mesh>
        )}

        {/* Legs for trousers/kediyu only (chaniya covers legs completely) */}
        {outfitType !== 'chaniya' &&
          [
            { side: -1, legRef: leftLegRef, kneeRef: leftKneeRef },
            { side: 1, legRef: rightLegRef, kneeRef: rightKneeRef },
          ].map(({ side, legRef, kneeRef }) => (
            <group key={side} ref={legRef} position={[side * 0.088, -0.02, 0]}>
              <mesh material={materials.bottom}>
                <sphereGeometry args={[0.06, 12, 12]} />
              </mesh>
              <mesh geometry={legGeo} castShadow material={materials.bottom} />
              <group ref={kneeRef} position={[0, -0.42, 0]}>
                <mesh material={materials.bottom}>
                  <sphereGeometry args={[0.046, 10, 10]} />
                </mesh>
                <mesh geometry={legGeo} scale={[0.84, 0.96, 0.84]} castShadow material={materials.bottom} />
                <mesh position={[0, -0.39, 0]} material={materials.skin}>
                  <cylinderGeometry args={[0.032, 0.03, 0.05, 12]} />
                </mesh>
                <mesh position={[0, -0.415, 0.038]} rotation={[Math.PI / 2, 0, 0]} scale={[0.92, 1.38, 0.62]} castShadow material={materials.shoe}>
                  <capsuleGeometry args={[0.044, 0.075, 6, 12]} />
                </mesh>
              </group>
            </group>
          ))}

        <group ref={torsoRef} position={[0, 0.02, 0]}>
          <mesh
            geometry={gender === 'female' ? torsoGeo.female : torsoGeo.male}
            scale={[1.08, 1, 0.78]}
            castShadow
            receiveShadow
            material={materials.top}
          />

          {/* Traditional Gujarati Choli Waistband & Thin Draped Dupatta / Odhni */}
          {outfitType === 'chaniya' && (
            <group>
              <mesh position={[0, 0.08, 0]} scale={[1.08, 1, 0.79]}>
                <cylinderGeometry args={[0.112, 0.114, 0.032, 20]} />
                <meshStandardMaterial color="#f59e0b" metalness={0.35} roughness={0.4} />
              </mesh>
              <mesh geometry={dupattaGeo} castShadow>
                <meshPhysicalMaterial
                  color="#f59e0b"
                  map={fabricTex}
                  roughness={0.78}
                  sheen={0.45}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </group>
          )}

          <mesh position={[0, 0.41, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.7, 1, 0.74]} castShadow material={materials.top}>
            <capsuleGeometry args={[0.072, shoulderHalf * 1.45, 8, 14]} />
          </mesh>

          {propType === 'backpack' && (
            <mesh position={[0, 0.25, -0.14]} castShadow>
              <capsuleGeometry args={[0.11, 0.16, 6, 12]} />
              <meshStandardMaterial color="#0f172a" roughness={0.78} />
            </mesh>
          )}

          <group ref={headRef} position={[0, 0.59, 0.01]}>
            <mesh
              geometry={headGeo}
              scale={[0.88, 1.0, 0.96]}
              castShadow
              material={materials.faceSkin}
            />

            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 0.082, 0.01, 0]} material={materials.skin}>
                <sphereGeometry args={[0.015, 8, 8]} />
              </mesh>
            ))}

            {[-0.027, 0.027].map((ex, i) => (
              <group key={i} position={[ex, 0.028, 0.082]}>
                <mesh>
                  <sphereGeometry args={[0.008, 8, 8]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.2} />
                </mesh>
                <mesh position={[0, 0, 0.0048]}>
                  <sphereGeometry args={[0.0042, 8, 8]} />
                  <meshStandardMaterial color={eyeColor} roughness={0.15} />
                </mesh>
              </group>
            ))}

            <SculptedHair
              gender={gender}
              styleIndex={hairStyle}
              material={materials.hair}
              girlBackHairGeo={girlBackHairGeo}
            />
          </group>

          {[
            { side: -1, armRef: leftArmRef, foreRef: leftForearmRef },
            { side: 1, armRef: rightArmRef, foreRef: rightForearmRef },
          ].map(({ side, armRef, foreRef }) => (
            <group key={side} ref={armRef} position={[side * (shoulderHalf + 0.01), 0.4, 0]}>
              <mesh material={materials.top}>
                <sphereGeometry args={[0.046, 12, 12]} />
              </mesh>
              <mesh position={[0, -0.05, 0]} castShadow material={materials.top}>
                <cylinderGeometry args={[0.043, 0.044, 0.1, 14]} />
              </mesh>
              <mesh geometry={armGeo} castShadow material={materials.skin} />
              <group ref={foreRef} position={[0, -0.25, 0]}>
                <mesh material={materials.skin}>
                  <sphereGeometry args={[0.03, 10, 10]} />
                </mesh>
                <mesh geometry={armGeo} scale={[0.85, 0.96, 0.85]} castShadow material={materials.skin} />
                <group position={[0, -0.245, 0.004]}>
                  <mesh scale={[0.76, 1.32, 1.08]} castShadow material={materials.skin}>
                    <sphereGeometry args={[0.023, 10, 10]} />
                  </mesh>
                  <mesh position={[-side * 0.012, -0.006, 0.018]} rotation={[0.45, 0, 0]} material={materials.skin}>
                    <capsuleGeometry args={[0.0052, 0.018, 4, 6]} />
                  </mesh>
                </group>

                {propType === 'dandiya' && (
                  <mesh position={[0, -0.26, 0.16]} rotation={[Math.PI / 3, 0, 0]}>
                    <cylinderGeometry args={[0.014, 0.014, 0.4, 8]} />
                    <meshStandardMaterial color={side === -1 ? '#fbbf24' : '#ec4899'} roughness={0.35} />
                  </mesh>
                )}
                {propType === 'lightstick' && side === 1 && (
                  <mesh position={[0, -0.26, 0.12]} rotation={[Math.PI / 3, 0, 0]}>
                    <cylinderGeometry args={[0.016, 0.016, 0.3, 6]} />
                    <meshBasicMaterial color={propColor} />
                  </mesh>
                )}
              </group>
            </group>
          ))}
        </group>
      </group>
    </group>
  );
}
