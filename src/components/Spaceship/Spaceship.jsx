import React, { forwardRef, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * High-detail reusable white orbital spaceplane built with smooth LatheGeometry fuselage,
 * beveled ExtrudeGeometry swept delta wings, vertical tail fin, wraparound cockpit glass,
 * triple propulsion nozzles, and ground-calibrated tricycle landing gear.
 */
export const Spaceship = forwardRef(function Spaceship(
  {
    visible = false,
    cockpitActive = false,
    doorOpen = false,
    gearDeployed = true,
    landingLightsOn = true,
    enginesThrusting = true,
    showDust = false,
    position = [-16.5, 22, 22.5],
  },
  forwardedRef
) {
  const shipRef = useRef();
  const rampRef = useRef();
  const gearRef = useRef();
  const exhaustRefs = useRef([]);
  const dustRef = useRef();

  const { fuselageGeo, wingGeo, tailGeo, materials } = useMemo(() => {
    // 1. Smooth LatheGeometry Contoured Spaceplane Fuselage (Nose +Z -> Tail -Z)
    const pts = [
      new THREE.Vector2(0.0, 4.1),
      new THREE.Vector2(0.16, 3.8),
      new THREE.Vector2(0.42, 3.2),
      new THREE.Vector2(0.68, 2.3),
      new THREE.Vector2(0.84, 1.3),
      new THREE.Vector2(0.92, 0.2),
      new THREE.Vector2(0.94, -1.1),
      new THREE.Vector2(0.88, -2.2),
      new THREE.Vector2(0.76, -2.85),
      new THREE.Vector2(0.0, -2.9),
    ];
    const fGeo = new THREE.LatheGeometry(pts, 36);
    fGeo.rotateX(Math.PI / 2); // Align lathe Y axis along +Z

    // 2. Beveled Swept Delta Wing Shape (ExtrudeGeometry)
    const wShape = new THREE.Shape();
    wShape.moveTo(0.65, 1.15);
    wShape.lineTo(3.45, -1.25);
    wShape.lineTo(3.45, -2.15);
    wShape.lineTo(0.65, -2.25);
    wShape.closePath();

    const wGeo = new THREE.ExtrudeGeometry(wShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    wGeo.rotateX(-Math.PI / 2);

    // 3. Beveled Vertical Tail Stabilizer
    const tShape = new THREE.Shape();
    tShape.moveTo(-1.15, 0.4);
    tShape.lineTo(-2.35, 1.95);
    tShape.lineTo(-2.75, 1.95);
    tShape.lineTo(-2.45, 0.4);
    tShape.closePath();

    const tGeo = new THREE.ExtrudeGeometry(tShape, {
      depth: 0.09,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 2,
    });
    tGeo.rotateY(Math.PI / 2);

    // 4. Procedural Ceramic Panel-Line Texture
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 512;
    pCanvas.height = 512;
    const pCtx = pCanvas.getContext('2d');
    pCtx.fillStyle = '#f8fafc';
    pCtx.fillRect(0, 0, 512, 512);
    pCtx.strokeStyle = 'rgba(100, 116, 139, 0.24)';
    pCtx.lineWidth = 2;
    for (let x = 0; x < 512; x += 64) {
      pCtx.beginPath();
      pCtx.moveTo(x, 0);
      pCtx.lineTo(x, 512);
      pCtx.stroke();
    }
    for (let y = 0; y < 512; y += 64) {
      pCtx.beginPath();
      pCtx.moveTo(0, y);
      pCtx.lineTo(512, y);
      pCtx.stroke();
    }
    const panelTex = new THREE.CanvasTexture(pCanvas);
    panelTex.wrapS = THREE.RepeatWrapping;
    panelTex.wrapT = THREE.RepeatWrapping;
    panelTex.repeat.set(3, 4);

    const mats = {
      ceramicWhite: new THREE.MeshPhysicalMaterial({
        map: panelTex,
        color: '#f8fafc',
        metalness: 0.28,
        roughness: 0.2,
        clearcoat: 0.65,
        clearcoatRoughness: 0.18,
      }),
      thermalBlack: new THREE.MeshStandardMaterial({
        color: '#111827',
        metalness: 0.55,
        roughness: 0.42,
      }),
      titaniumSilver: new THREE.MeshStandardMaterial({
        color: '#94a3b8',
        metalness: 0.86,
        roughness: 0.22,
      }),
      cockpitGlass: new THREE.MeshPhysicalMaterial({
        color: '#061a30',
        metalness: 0.2,
        roughness: 0.05,
        clearcoat: 1.0,
        transparent: true,
        opacity: 0.86,
        emissive: '#0284c7',
        emissiveIntensity: 0.18,
      }),
      engineGlow: new THREE.MeshBasicMaterial({
        color: '#38bdf8',
      }),
      exhaustPlume: new THREE.MeshBasicMaterial({
        color: '#7dd3fc',
        transparent: true,
        opacity: 0.88,
      }),
    };

    return { fuselageGeo: fGeo, wingGeo: wGeo, tailGeo: tGeo, materials: mats };
  }, []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const pulse = enginesThrusting ? 1.0 + Math.sin(t * 22) * 0.18 : 0.16;

    exhaustRefs.current.forEach((mesh) => {
      if (mesh) mesh.scale.set(1, pulse, 1);
    });

    if (rampRef.current) {
      const targetAngle = doorOpen ? 0.58 : -0.15;
      rampRef.current.rotation.z = THREE.MathUtils.lerp(rampRef.current.rotation.z, targetAngle, 0.12);
    }

    if (gearRef.current) {
      const targetGearY = gearDeployed ? 0 : 0.42;
      gearRef.current.position.y = THREE.MathUtils.lerp(gearRef.current.position.y, targetGearY, 0.12);
      gearRef.current.visible = gearRef.current.position.y < 0.38;
    }

    if (dustRef.current) {
      const dustScale = showDust ? 1 + (Math.sin(t * 3.5) * 0.15 + 0.15) : 0.01;
      dustRef.current.scale.set(dustScale, 1, dustScale);
      dustRef.current.visible = showDust;
    }

    materials.cockpitGlass.emissiveIntensity = THREE.MathUtils.lerp(
      materials.cockpitGlass.emissiveIntensity,
      cockpitActive ? 1.4 : 0.18,
      0.08
    );
  });

  const assignRef = (node) => {
    shipRef.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  return (
    <group ref={assignRef} position={position} visible={visible}>
      {/* Smooth Contoured Spaceplane Fuselage */}
      <mesh geometry={fuselageGeo} scale={[1.05, 0.72, 1]} material={materials.ceramicWhite} castShadow receiveShadow />

      {/* Thermal-Protection Underbelly Shield */}
      <mesh position={[0, -0.32, 0.2]} rotation={[Math.PI / 2, 0, 0]} scale={[0.92, 2.5, 0.26]} material={materials.thermalBlack}>
        <capsuleGeometry args={[0.84, 2.1, 14, 24]} />
      </mesh>

      {/* Dark Nose Tip */}
      <mesh position={[0, 0, 3.92]} rotation={[Math.PI / 2, 0, 0]} material={materials.thermalBlack}>
        <coneGeometry args={[0.2, 0.5, 20]} />
      </mesh>

      {/* Wraparound Glass Cockpit Canopy */}
      <mesh position={[0, 0.42, 1.55]} rotation={[0.18, 0, 0]} scale={[0.7, 0.44, 1.42]} material={materials.cockpitGlass}>
        <sphereGeometry args={[0.82, 28, 20]} />
      </mesh>
      <pointLight
        position={[0, 0.65, 1.5]}
        color="#38bdf8"
        intensity={cockpitActive || doorOpen ? 4.0 : 0}
        distance={8}
      />

      {/* Beveled Swept Delta Wings (Right & Mirrored Left) */}
      <mesh geometry={wingGeo} position={[0, -0.14, 0]} material={materials.ceramicWhite} castShadow receiveShadow />
      <mesh geometry={wingGeo} position={[0, -0.14, 0]} scale={[-1, 1, 1]} material={materials.ceramicWhite} castShadow receiveShadow />

      {/* Wingtip Finlets */}
      {[-3.45, 3.45].map((x, idx) => (
        <mesh key={idx} position={[x, 0.14, -1.7]} rotation={[0, 0, idx === 0 ? 0.18 : -0.18]} material={materials.ceramicWhite} castShadow>
          <boxGeometry args={[0.07, 0.55, 0.9]} />
        </mesh>
      ))}

      {/* Central Vertical Tail Stabilizer */}
      <mesh geometry={tailGeo} position={[-0.045, 0.05, 0]} material={materials.ceramicWhite} castShadow />

      {/* Triple Rear Propulsion Engines */}
      {[-0.48, 0, 0.48].map((x, idx) => (
        <group key={idx} position={[x, idx === 1 ? 0.16 : -0.06, -2.75]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.titaniumSilver} castShadow>
            <cylinderGeometry args={[0.22, 0.29, 0.65, 20]} />
          </mesh>
          <mesh position={[0, 0, -0.34]} material={materials.engineGlow}>
            <torusGeometry args={[0.2, 0.036, 10, 22]} />
          </mesh>
          <mesh
            ref={(el) => (exhaustRefs.current[idx] = el)}
            position={[0, 0, -0.85]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={materials.exhaustPlume}
          >
            <coneGeometry args={[0.19, enginesThrusting ? 1.35 : 0.2, 16]} />
          </mesh>
        </group>
      ))}

      {/* Boarding Hatch & Animated Ramp */}
      <group position={[0.92, -0.15, 0.75]} ref={rampRef}>
        <mesh position={[0.45, -0.16, 0]} rotation={[0, 0, -0.32]} material={materials.titaniumSilver} castShadow>
          <boxGeometry args={[1.05, 0.07, 0.95]} />
        </mesh>
        {doorOpen && (
          <mesh position={[0.16, 0.22, 0]} material={materials.engineGlow}>
            <boxGeometry args={[0.07, 0.56, 0.75]} />
          </mesh>
        )}
      </group>

      {/* Ground-Calibrated Tricycle Landing Gear (Wheel bottoms at y = -0.55) */}
      <group ref={gearRef}>
        {[
          [0, -0.32, 2.05],
          [-1.35, -0.32, -0.95],
          [1.35, -0.32, -0.95],
        ].map(([x, y, z], idx) => (
          <group key={idx} position={[x, y, z]}>
            <mesh material={materials.titaniumSilver} castShadow>
              <cylinderGeometry args={[0.05, 0.05, 0.36, 10]} />
            </mesh>
            <mesh position={[0, -0.14, 0]} material={materials.thermalBlack} castShadow>
              <cylinderGeometry args={[0.14, 0.14, 0.08, 16]} rotation={[0, 0, Math.PI / 2]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Landing Lights (always mounted, intensity toggled to avoid shader recompile) */}
      <pointLight
        position={[0, -0.75, 1.4]}
        color="#7dd3fc"
        intensity={landingLightsOn ? 5.0 : 0}
        distance={16}
      />

      {/* Landing Dust Ring */}
      <mesh ref={dustRef} position={[0, -0.52, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[2.5, 4.8, 36]} />
        <meshBasicMaterial color="#cbd5e1" transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
});
