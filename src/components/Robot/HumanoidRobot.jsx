import React, { forwardRef, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { updateRobotPose } from '../../animations/robotAnimations';

/**
 * Sleek, human-proportioned futuristic humanoid AI assistant (~1.82m tall):
 * athletic V-taper torso, natural shoulder width, sculpted head & jawline,
 * expressive cyan LED eyes, articulated joints, 5-fingered hand silhouettes,
 * and ground-locked human walking/running gait.
 */
export const HumanoidRobot = forwardRef(function HumanoidRobot(
  {
    position = [0, 0, 17],
    rotationY = Math.PI,
    mode = 'idle',
    walkSpeed = 0,
    animStateRef = null,
    walkTarget = null,
    onReachTarget = null,
    visible = true,
  },
  forwardedRef
) {
  const rootRef = useRef();
  const hipsRef = useRef();
  const torsoRef = useRef();
  const neckRef = useRef();
  const headRef = useRef();
  const leftEyeRef = useRef();
  const rightEyeRef = useRef();

  const leftShoulderRef = useRef();
  const leftElbowRef = useRef();
  const rightShoulderRef = useRef();
  const rightElbowRef = useRef();

  const leftHipRef = useRef();
  const leftKneeRef = useRef();
  const leftAnkleRef = useRef();
  const rightHipRef = useRef();
  const rightKneeRef = useRef();
  const rightAnkleRef = useRef();

  const animState = useRef({
    walkPhase: 0,
    reached: false,
  });

  React.useEffect(() => {
    animState.current.reached = false;
  }, [walkTarget]);

  const materials = useMemo(() => {
    return {
      armorWhite: new THREE.MeshPhysicalMaterial({
        color: '#f1f5f9',
        metalness: 0.35,
        roughness: 0.18,
        clearcoat: 0.5,
      }),
      armorSilver: new THREE.MeshStandardMaterial({
        color: '#cbd5e1',
        metalness: 0.78,
        roughness: 0.22,
      }),
      titaniumDark: new THREE.MeshStandardMaterial({
        color: '#182235',
        metalness: 0.85,
        roughness: 0.32,
      }),
      carbonTrim: new THREE.MeshStandardMaterial({
        color: '#0b1120',
        metalness: 0.6,
        roughness: 0.45,
      }),
      visorGlass: new THREE.MeshPhysicalMaterial({
        color: '#040a18',
        metalness: 0.9,
        roughness: 0.06,
        clearcoat: 1.0,
      }),
      cyanGlow: new THREE.MeshStandardMaterial({
        color: '#38bdf8',
        emissive: '#38bdf8',
        emissiveIntensity: 2.3,
        roughness: 0.12,
      }),
    };
  }, []);

  useFrame((state, delta) => {
    if (!rootRef.current || !visible) return;
    const clampedDelta = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;

    let currentMode = animStateRef ? animStateRef.current.mode : mode;
    const currentSpeed = animStateRef ? animStateRef.current.speed : walkSpeed;

    if ((currentMode === 'boarding' || currentMode === 'exiting') && walkTarget) {
      const targetVec = new THREE.Vector3(walkTarget[0], walkTarget[1] ?? 0, walkTarget[2]);
      const pos = rootRef.current.position;
      const dx = targetVec.x - pos.x;
      const dz = targetVec.z - pos.z;
      const dist = Math.hypot(dx, dz);

      if (dist > 0.12) {
        animState.current.reached = false;
        const speed = 2.15;
        const step = Math.min(dist, speed * clampedDelta);
        pos.x += (dx / dist) * step;
        pos.z += (dz / dist) * step;
        if (walkTarget[1] !== undefined) {
          pos.y = THREE.MathUtils.lerp(pos.y, walkTarget[1], clampedDelta * 5);
        }

        const targetAngle = Math.atan2(dx, dz);
        let diff = targetAngle - rootRef.current.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        rootRef.current.rotation.y += diff * Math.min(1, clampedDelta * 8);

        animState.current.walkPhase += clampedDelta * 6.8;
      } else {
        currentMode = 'idle';
        if (!animState.current.reached) {
          animState.current.reached = true;
          if (onReachTarget) onReachTarget();
        }
      }
    } else if (currentMode === 'walk' || currentMode === 'run') {
      animState.current.reached = false;
      const phaseRate = currentMode === 'run' ? 10.5 : 7.0;
      const dirSign = currentSpeed < -0.05 ? -1 : 1;
      const speedFactor = Math.max(0.45, Math.min(1.4, Math.abs(currentSpeed) / 3.4));
      animState.current.walkPhase += clampedDelta * phaseRate * speedFactor * dirSign;
    } else {
      animState.current.reached = false;
    }

    const blinkCycle = elapsed % 4.4;
    const eyeScaleY = blinkCycle > 4.25 ? 0.12 : 1.0;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = THREE.MathUtils.lerp(leftEyeRef.current.scale.y, eyeScaleY, 0.45);
    if (rightEyeRef.current) rightEyeRef.current.scale.y = THREE.MathUtils.lerp(rightEyeRef.current.scale.y, eyeScaleY, 0.45);

    updateRobotPose(
      {
        hips: hipsRef.current,
        torso: torsoRef.current,
        neck: neckRef.current,
        head: headRef.current,
        leftShoulder: leftShoulderRef.current,
        leftElbow: leftElbowRef.current,
        rightShoulder: rightShoulderRef.current,
        rightElbow: rightElbowRef.current,
        leftHip: leftHipRef.current,
        leftKnee: leftKneeRef.current,
        leftAnkle: leftAnkleRef.current,
        rightHip: rightHipRef.current,
        rightKnee: rightKneeRef.current,
        rightAnkle: rightAnkleRef.current,
      },
      {
        mode: currentMode,
        walkSpeed: currentSpeed || 1,
        walkPhase: animState.current.walkPhase,
      },
      clampedDelta,
      elapsed
    );
  });

  const assignRoot = (node) => {
    rootRef.current = node;
    if (typeof forwardedRef === 'function') forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };

  return (
    <group ref={assignRoot} position={position} rotation={[0, rotationY, 0]} visible={visible}>
      {/* Sleek Pelvis / Hips */}
      <group ref={hipsRef} position={[0, 0.98, 0]}>
        <mesh scale={[1.15, 0.72, 0.85]} material={materials.titaniumDark} castShadow>
          <sphereGeometry args={[0.12, 18, 14]} />
        </mesh>
        <mesh position={[0, 0.02, 0.035]} scale={[1.15, 0.65, 0.75]} material={materials.armorWhite} castShadow>
          <sphereGeometry args={[0.115, 18, 14]} />
        </mesh>

        {/* Athletic V-Taper Torso */}
        <group ref={torsoRef} position={[0, 0.09, 0]}>
          {/* Tapered Waist */}
          <mesh position={[0, 0.08, 0]} scale={[1.05, 1, 0.78]} material={materials.carbonTrim} castShadow>
            <cylinderGeometry args={[0.115, 0.105, 0.16, 20]} />
          </mesh>

          {/* Sculpted Chest & Ribcage */}
          <mesh position={[0, 0.28, 0.01]} scale={[1.15, 1, 0.74]} material={materials.armorWhite} castShadow>
            <cylinderGeometry args={[0.17, 0.12, 0.3, 24]} />
          </mesh>

          {/* Pectoral Armor Contours */}
          <mesh position={[-0.072, 0.31, 0.095]} rotation={[0.08, -0.2, 0]} scale={[1, 0.85, 0.5]} material={materials.armorSilver} castShadow>
            <sphereGeometry args={[0.085, 16, 14]} />
          </mesh>
          <mesh position={[0.072, 0.31, 0.095]} rotation={[0.08, 0.2, 0]} scale={[1, 0.85, 0.5]} material={materials.armorSilver} castShadow>
            <sphereGeometry args={[0.085, 16, 14]} />
          </mesh>

          {/* Collarbone & Sternum Core */}
          <mesh position={[0, 0.43, 0.01]} scale={[1.15, 1, 0.82]} material={materials.titaniumDark} castShadow>
            <cylinderGeometry args={[0.09, 0.13, 0.05, 18]} />
          </mesh>
          <mesh position={[0, 0.31, 0.128]} rotation={[Math.PI / 2, 0, 0]} material={materials.cyanGlow}>
            <cylinderGeometry args={[0.028, 0.028, 0.016, 20]} />
          </mesh>

          {/* Dorsal Spine Strip */}
          <mesh position={[0, 0.29, -0.105]} material={materials.titaniumDark} castShadow>
            <capsuleGeometry args={[0.05, 0.2, 8, 12]} />
          </mesh>
          <mesh position={[0, 0.29, -0.155]} material={materials.cyanGlow}>
            <boxGeometry args={[0.018, 0.16, 0.01]} />
          </mesh>

          {/* Human-Proportioned Neck & Head */}
          <group ref={neckRef} position={[0, 0.46, 0]}>
            <mesh position={[0, 0.045, 0]} material={materials.titaniumDark} castShadow>
              <cylinderGeometry args={[0.044, 0.056, 0.11, 16]} />
            </mesh>

            <group ref={headRef} position={[0, 0.165, 0.01]}>
              {/* Oval Human Cranium */}
              <mesh scale={[0.82, 1.05, 0.94]} material={materials.armorWhite} castShadow>
                <sphereGeometry args={[0.115, 24, 24]} />
              </mesh>
              {/* Sculpted Jaw & Chin */}
              <mesh position={[0, -0.058, 0.032]} scale={[0.88, 1, 0.9]} material={materials.armorSilver} castShadow>
                <cylinderGeometry args={[0.068, 0.046, 0.075, 18]} />
              </mesh>
              {/* Curved Visor Band */}
              <mesh position={[0, 0.01, 0.058]} scale={[0.92, 0.52, 0.72]} material={materials.visorGlass}>
                <sphereGeometry args={[0.102, 24, 18]} />
              </mesh>
              {/* Two Expressive LED Eyes */}
              <mesh ref={leftEyeRef} position={[-0.034, 0.014, 0.116]} rotation={[0, 0, Math.PI / 2]} material={materials.cyanGlow}>
                <capsuleGeometry args={[0.009, 0.018, 6, 12]} />
              </mesh>
              <mesh ref={rightEyeRef} position={[0.034, 0.014, 0.116]} rotation={[0, 0, Math.PI / 2]} material={materials.cyanGlow}>
                <capsuleGeometry args={[0.009, 0.018, 6, 12]} />
              </mesh>
              {/* Subtle Ear Pods */}
              {[-1, 1].map((side) => (
                <mesh key={side} position={[side * 0.098, 0.005, -0.005]} rotation={[0, 0, Math.PI / 2]} material={materials.armorSilver}>
                  <cylinderGeometry args={[0.025, 0.025, 0.02, 14]} />
                </mesh>
              ))}
            </group>
          </group>

          {/* Natural-Proportion Left & Right Arms */}
          {[
            { side: -1, shoulderRef: leftShoulderRef, elbowRef: leftElbowRef },
            { side: 1, shoulderRef: rightShoulderRef, elbowRef: rightElbowRef },
          ].map(({ side, shoulderRef, elbowRef }) => (
            <group key={side} ref={shoulderRef} position={[side * 0.215, 0.38, 0]}>
              {/* Deltoid */}
              <mesh material={materials.titaniumDark} castShadow>
                <sphereGeometry args={[0.052, 16, 16]} />
              </mesh>
              <mesh position={[side * 0.012, 0.01, 0]} material={materials.armorWhite} castShadow>
                <sphereGeometry args={[0.056, 16, 16, 0, Math.PI * 2, 0, Math.PI * 0.58]} />
              </mesh>
              {/* Sculpted Upper Arm */}
              <mesh position={[0, -0.14, 0]} material={materials.armorWhite} castShadow>
                <capsuleGeometry args={[0.04, 0.18, 8, 14]} />
              </mesh>

              {/* Elbow & Forearm */}
              <group ref={elbowRef} position={[0, -0.28, 0]}>
                <mesh material={materials.titaniumDark} castShadow>
                  <sphereGeometry args={[0.038, 14, 14]} />
                </mesh>
                <mesh position={[0, -0.13, 0]} material={materials.armorSilver} castShadow>
                  <capsuleGeometry args={[0.035, 0.17, 8, 14]} />
                </mesh>
                <mesh position={[side * 0.036, -0.12, 0]} material={materials.cyanGlow}>
                  <boxGeometry args={[0.006, 0.1, 0.01]} />
                </mesh>
                {/* Articulated Wrist & Hand with Fingers */}
                <group position={[0, -0.26, 0]}>
                  <mesh material={materials.titaniumDark} castShadow>
                    <boxGeometry args={[0.032, 0.062, 0.052]} />
                  </mesh>
                  {[-0.016, -0.005, 0.006, 0.017].map((fz, fIdx) => (
                    <mesh key={fIdx} position={[0, -0.046, fz]} material={materials.armorSilver}>
                      <capsuleGeometry args={[0.005, 0.025, 4, 6]} />
                    </mesh>
                  ))}
                  <mesh position={[-side * 0.018, -0.025, 0.028]} rotation={[0.45, 0, 0]} material={materials.titaniumDark}>
                    <capsuleGeometry args={[0.006, 0.022, 4, 6]} />
                  </mesh>
                </group>
              </group>
            </group>
          ))}
        </group>

        {/* Natural-Proportion Left & Right Legs */}
        {[
          { side: -1, hipRef: leftHipRef, kneeRef: leftKneeRef, ankleRef: leftAnkleRef },
          { side: 1, hipRef: rightHipRef, kneeRef: rightKneeRef, ankleRef: rightAnkleRef },
        ].map(({ side, hipRef, kneeRef, ankleRef }) => (
          <group key={side} ref={hipRef} position={[side * 0.095, -0.04, 0]}>
            <mesh material={materials.titaniumDark} castShadow>
              <sphereGeometry args={[0.056, 16, 16]} />
            </mesh>
            {/* Thigh */}
            <mesh position={[0, -0.22, 0]} material={materials.armorWhite} castShadow>
              <capsuleGeometry args={[0.058, 0.3, 8, 16]} />
            </mesh>

            {/* Knee */}
            <group ref={kneeRef} position={[0, -0.44, 0]}>
              <mesh material={materials.titaniumDark} castShadow>
                <sphereGeometry args={[0.048, 14, 14]} />
              </mesh>
              <mesh position={[0, 0.01, 0.048]} material={materials.armorSilver} castShadow>
                <boxGeometry args={[0.07, 0.08, 0.025]} />
              </mesh>
              {/* Shin / Calf */}
              <mesh position={[0, -0.22, 0]} material={materials.armorSilver} castShadow>
                <capsuleGeometry args={[0.048, 0.3, 8, 16]} />
              </mesh>
              <mesh position={[side * 0.048, -0.2, 0.01]} material={materials.cyanGlow}>
                <boxGeometry args={[0.006, 0.15, 0.01]} />
              </mesh>

              {/* Ankle & Boot */}
              <group ref={ankleRef} position={[0, -0.43, 0]}>
                <mesh material={materials.titaniumDark} castShadow>
                  <sphereGeometry args={[0.038, 12, 12]} />
                </mesh>
                <mesh position={[0, -0.032, 0.048]} material={materials.armorWhite} castShadow>
                  <boxGeometry args={[0.082, 0.05, 0.19]} />
                </mesh>
                <mesh position={[0, -0.055, 0.048]} material={materials.titaniumDark} castShadow>
                  <boxGeometry args={[0.088, 0.024, 0.205]} />
                </mesh>
              </group>
            </group>
          </group>
        ))}
      </group>
    </group>
  );
});
