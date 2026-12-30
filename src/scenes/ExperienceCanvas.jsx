import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { BVMScene } from './BVMScene';
import { HumanoidRobot } from '../components/Robot/HumanoidRobot';

const GarbaScene = React.lazy(() =>
  import('./GarbaScene').then((m) => ({ default: m.GarbaScene }))
);
const GSLRScene = React.lazy(() =>
  import('./GSLRScene').then((m) => ({ default: m.GSLRScene }))
);
import { Spaceship } from '../components/Spaceship/Spaceship';
import { LandingPadBeacon } from '../components/Spaceship/LandingPadBeacon';
import { SpaceshipCockpit } from '../components/Spaceship/SpaceshipCockpit';
import { SCENE_CONFIGS, TRAVEL_STATES } from '../data/events';
import { stepRobotControl } from '../systems/RobotController';
import { updateThirdPersonCamera } from '../systems/CameraManager';
import { animateSpaceshipDescent, animateSpaceshipTakeoff } from '../animations/spaceshipAnimations';
import { soundEngine } from '../utils/soundEngine';

const ACTIVATION_RADIUS = 15.5;
const BOARDING_RADIUS = 4.2;
const DISMISS_RADIUS = 21.0;

// Reusable scratch objects to prevent per-frame GC allocations
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _eyeOffset = new THREE.Vector3();
const _lookOffset = new THREE.Vector3();
const _camTargetVec = new THREE.Vector3();
const _lookVec = new THREE.Vector3();

function SceneDirector({
  travelState,
  activeScene,
  targetDestination,
  inputRef,
  onTransition,
  onSceneSwitch,
  onSelectDestination,
  onNearPadArrivingChange,
  onWarpFlash,
}) {
  const { camera, size } = useThree();
  const controlsRef = useRef();
  const robotRef = useRef();
  const shipRef = useRef();
  const cockpitRef = useRef();
  const velocityRef = useRef(0);
  const shipStateRef = useRef('hidden'); // 'hidden' | 'arriving' | 'landed' | 'departing'
  const activeTimelineRef = useRef(null);
  const lastNearArrivingRef = useRef(false);
  const robotAnimRef = useRef({ mode: 'idle', speed: 0 });

  const [robotTarget, setRobotTarget] = useState(null);
  const [robotVisible, setRobotVisible] = useState(true);

  const [shipVisible, setShipVisible] = useState(false);
  const [doorOpen, setDoorOpen] = useState(false);
  const [cockpitActive, setCockpitActive] = useState(false);
  const [gearDeployed, setGearDeployed] = useState(true);
  const [enginesThrusting, setEnginesThrusting] = useState(true);
  const [showDust, setShowDust] = useState(false);

  const cockpitPosRef = useRef([0, 0, 0]);
  const cockpitPitchRef = useRef(0);
  const [cockpitRotY, setCockpitRotY] = useState(0);

  const isMobile = size.width < 768;
  const isPortrait = size.width < size.height;
  const sceneCfg = SCENE_CONFIGS[activeScene] || SCENE_CONFIGS.bvm;

  useEffect(() => {
    camera.fov = isPortrait ? 64 : isMobile ? 58 : 52;
    camera.updateProjectionMatrix();
  }, [isMobile, isPortrait, camera]);

  // Preload lazy event scenes quietly after startup so travel/landing has zero chunk stall
  useEffect(() => {
    const preloadTimer = setTimeout(() => {
      import('./GarbaScene');
      import('./GSLRScene');
    }, 1500);
    return () => clearTimeout(preloadTimer);
  }, []);

  // Initial placement on BVM immediately when website loads
  useEffect(() => {
    if (robotRef.current) {
      robotRef.current.position.set(...SCENE_CONFIGS.bvm.robotSpawn);
      robotRef.current.rotation.y = SCENE_CONFIGS.bvm.robotRotY;
    }
    camera.position.set(0, 3.2, 27.0);
  }, [camera]);

  // Helper to check boarding distance after landing
  const evaluateBoardingAfterLanding = (cfg) => {
    if (!robotRef.current) {
      onTransition(TRAVEL_STATES.SPACESHIP_LANDED);
      return;
    }
    const [lx, , lz] = cfg.landingPad;
    const [ox, , oz] = cfg.boardingOffset;
    const boardDist = Math.hypot(
      robotRef.current.position.x - (lx + ox),
      robotRef.current.position.z - (lz + oz)
    );
    if (boardDist < BOARDING_RADIUS) {
      onTransition(TRAVEL_STATES.NEAR_SPACESHIP);
    } else {
      onTransition(TRAVEL_STATES.SPACESHIP_LANDED);
    }
  };

  // Central Travel State Machine Orchestration
  useEffect(() => {
    let timer;
    let watchdog;
    let rafId;

    if (activeTimelineRef.current) {
      activeTimelineRef.current.kill();
      activeTimelineRef.current = null;
    }

    if (travelState === TRAVEL_STATES.SPACESHIP_ARRIVING) {
      shipStateRef.current = 'arriving';
      setShipVisible(true);
      setGearDeployed(true);
      setEnginesThrusting(true);
      setDoorOpen(false);
      setCockpitActive(false);
      soundEngine.startEngine(0.6);

      const completeArrival = () => {
        if (shipStateRef.current !== 'arriving') return;
        shipStateRef.current = 'landed';
        setEnginesThrusting(false);
        setShowDust(false);
        soundEngine.stopEngine();
        if (lastNearArrivingRef.current) {
          lastNearArrivingRef.current = false;
          onNearPadArrivingChange(false);
        }
        evaluateBoardingAfterLanding(sceneCfg);
      };

      activeTimelineRef.current = animateSpaceshipDescent(
        shipRef.current,
        sceneCfg.landingPad,
        sceneCfg.shipRotY,
        () => {
          setShowDust(true);
          soundEngine.playLandingThud();
        },
        completeArrival
      );

      // Safe watchdog so arrival never hangs indefinitely
      watchdog = setTimeout(completeArrival, 5500);
    } else if (travelState === TRAVEL_STATES.SPACESHIP_DEPARTING) {
      shipStateRef.current = 'departing';
      setDoorOpen(false);
      setGearDeployed(false);
      setEnginesThrusting(true);
      soundEngine.startEngine(0.5);

      const completeDeparture = () => {
        shipStateRef.current = 'hidden';
        setShipVisible(false);
        soundEngine.stopEngine();
        onTransition(TRAVEL_STATES.EXPLORING);
      };

      activeTimelineRef.current = animateSpaceshipTakeoff(
        shipRef.current,
        sceneCfg.landingPad,
        completeDeparture
      );
      watchdog = setTimeout(completeDeparture, 4200);
    } else if (travelState === TRAVEL_STATES.BOARDING) {
      velocityRef.current = 0;
      if (lastNearArrivingRef.current) {
        lastNearArrivingRef.current = false;
        onNearPadArrivingChange(false);
      }
      setDoorOpen(true);
      setCockpitActive(true);
      robotAnimRef.current.mode = 'idle';
      robotAnimRef.current.speed = 0;

      const [lx, , lz] = sceneCfg.landingPad;
      const [ox, , oz] = sceneCfg.boardingOffset;

      // Wait briefly for door/ramp to open, then walk robot smoothly inside
      timer = setTimeout(() => {
        robotAnimRef.current.mode = 'boarding';
        robotAnimRef.current.speed = 2.15;
        setRobotTarget([lx + ox * 0.2, 0.28, lz + oz * 0.2]);
      }, 280);

      // Safe fallback watchdog so boarding never gets stuck
      watchdog = setTimeout(() => {
        onTransition(TRAVEL_STATES.INSIDE_SPACESHIP);
      }, 3800);
    } else if (travelState === TRAVEL_STATES.INSIDE_SPACESHIP) {
      setRobotVisible(false);
      setDoorOpen(false);
      setShipVisible(false);
      setRobotTarget(null);

      const [lx, ly, lz] = sceneCfg.landingPad;
      cockpitPosRef.current = [lx, ly + 0.35, lz];
      if (cockpitRef.current) {
        cockpitRef.current.position.set(lx, ly + 0.35, lz);
      }
      setCockpitRotY(sceneCfg.shipRotY);

      timer = setTimeout(() => {
        onTransition(TRAVEL_STATES.DESTINATION_SELECTION);
      }, 420);
    } else if (travelState === TRAVEL_STATES.TAKING_OFF) {
      soundEngine.startEngine(0.85);
      soundEngine.rampEngine(95, 580, 0.26, 1.4);

      const startY = sceneCfg.landingPad[1] + 0.35;
      const startTime = performance.now();
      const animateRise = (now) => {
        const elapsed = (now - startTime) / 1000;
        const progress = Math.min(1, elapsed / 2.2);
        const eased = progress * progress * progress;
        const curY = startY + eased * 36;
        cockpitPosRef.current = [sceneCfg.landingPad[0], curY, sceneCfg.landingPad[2]];
        if (cockpitRef.current) {
          cockpitRef.current.position.set(sceneCfg.landingPad[0], curY, sceneCfg.landingPad[2]);
        }
        if (progress < 1) {
          rafId = requestAnimationFrame(animateRise);
        } else {
          onTransition(TRAVEL_STATES.TRAVELLING);
        }
      };
      rafId = requestAnimationFrame(animateRise);
      watchdog = setTimeout(() => onTransition(TRAVEL_STATES.TRAVELLING), 3000);
    } else if (travelState === TRAVEL_STATES.TRAVELLING) {
      onWarpFlash(true);
      timer = setTimeout(() => {
        onSceneSwitch(targetDestination);
        soundEngine.startAmbience(targetDestination);

        const nextCfg = SCENE_CONFIGS[targetDestination] || SCENE_CONFIGS.bvm;
        cockpitPosRef.current = [
          nextCfg.landingPad[0],
          nextCfg.landingPad[1] + 36,
          nextCfg.landingPad[2],
        ];
        if (cockpitRef.current) {
          cockpitRef.current.position.set(...cockpitPosRef.current);
        }
        setCockpitRotY(nextCfg.shipRotY);
        onWarpFlash(false);
        onTransition(TRAVEL_STATES.LANDING);
      }, 750);
    } else if (travelState === TRAVEL_STATES.LANDING) {
      // Interior Cockpit Descent into the destination environment!
      const [tx, ty, tz] = sceneCfg.landingPad;
      const startY = ty + 36;
      const targetY = ty + 0.35;
      const startTime = performance.now();

      const animateDescend = (now) => {
        const elapsed = (now - startTime) / 1000;
        const progress = Math.min(1, elapsed / 2.4);
        const eased = 1 - Math.pow(1 - progress, 3);
        const curY = startY + (targetY - startY) * eased;
        cockpitPosRef.current = [tx, curY, tz];
        if (cockpitRef.current) {
          cockpitRef.current.position.set(tx, curY, tz);
        }
        if (progress < 1) {
          rafId = requestAnimationFrame(animateDescend);
        } else {
          soundEngine.playLandingThud();
          soundEngine.stopEngine();
          onTransition(TRAVEL_STATES.EXITING);
        }
      };
      rafId = requestAnimationFrame(animateDescend);
      watchdog = setTimeout(() => {
        soundEngine.playLandingThud();
        soundEngine.stopEngine();
        onTransition(TRAVEL_STATES.EXITING);
      }, 3200);
    } else if (travelState === TRAVEL_STATES.EXITING) {
      shipStateRef.current = 'landed';
      setShipVisible(true);
      if (shipRef.current) {
        shipRef.current.position.set(...sceneCfg.landingPad);
        shipRef.current.rotation.set(0, sceneCfg.shipRotY, 0);
      }
      setGearDeployed(true);
      setEnginesThrusting(false);
      setDoorOpen(true);
      setCockpitActive(true);
      setRobotVisible(true);
      robotAnimRef.current.mode = 'exiting';
      robotAnimRef.current.speed = 2.15;

      const [lx, , lz] = sceneCfg.landingPad;
      const [ox, , oz] = sceneCfg.boardingOffset;
      if (robotRef.current) {
        robotRef.current.position.set(lx + ox * 0.2, 0.28, lz + oz * 0.2);
      }
      setRobotTarget([lx + ox * 1.5, 0, lz + oz * 1.5]);

      // Safe fallback watchdog for exit
      watchdog = setTimeout(() => {
        setDoorOpen(false);
        robotAnimRef.current.mode = 'idle';
        robotAnimRef.current.speed = 0;
        setRobotTarget(null);
        onTransition(TRAVEL_STATES.SPACESHIP_LANDED);
      }, 3500);
    }

    return () => {
      if (activeTimelineRef.current) {
        activeTimelineRef.current.kill();
        activeTimelineRef.current = null;
      }
      if (timer) clearTimeout(timer);
      if (watchdog) clearTimeout(watchdog);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [
    travelState,
    sceneCfg,
    targetDestination,
    onTransition,
    onSceneSwitch,
    onNearPadArrivingChange,
    onWarpFlash,
  ]);

  // Per-frame Gameplay Loop: Robot Control, Proximity Arrival/Dismissal, and Camera
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const controllable = [
      TRAVEL_STATES.EXPLORING,
      TRAVEL_STATES.SPACESHIP_ARRIVING,
      TRAVEL_STATES.SPACESHIP_LANDED,
      TRAVEL_STATES.NEAR_SPACESHIP,
      TRAVEL_STATES.SPACESHIP_DEPARTING,
    ].includes(travelState);

    if (controllable && robotRef.current) {
      const shipParkedPos =
        shipStateRef.current === 'landed' && shipVisible ? sceneCfg.landingPad : null;

      const result = stepRobotControl({
        robotObj: robotRef.current,
        input: inputRef.current,
        velocityRef,
        delta: dt,
        sceneConfig: sceneCfg,
        shipParkedPos,
      });

      // Update ref directly (ZERO React re-renders per frame!)
      robotAnimRef.current.mode = result.mode;
      robotAnimRef.current.speed = result.speed;

      const [lx, , lz] = sceneCfg.landingPad;
      const [ox, , oz] = sceneCfg.boardingOffset;
      const padDist = Math.hypot(robotRef.current.position.x - lx, robotRef.current.position.z - lz);
      const boardDist = Math.hypot(
        robotRef.current.position.x - (lx + ox),
        robotRef.current.position.z - (lz + oz)
      );

      // 1. Trigger gradual spaceship arrival exactly once when entering activation zone
      if (
        travelState === TRAVEL_STATES.EXPLORING &&
        shipStateRef.current === 'hidden' &&
        padDist < ACTIVATION_RADIUS
      ) {
        shipStateRef.current = 'arriving';
        onTransition(TRAVEL_STATES.SPACESHIP_ARRIVING);
      }

      // 2. Only notify UI when boolean state actually changes
      if (travelState === TRAVEL_STATES.SPACESHIP_ARRIVING) {
        const isNear = boardDist < 5.5;
        if (lastNearArrivingRef.current !== isNear) {
          lastNearArrivingRef.current = isNear;
          onNearPadArrivingChange(isNear);
        }
      }

      // 3. Only evaluate boarding or dismissal AFTER landing is complete
      if (shipStateRef.current === 'landed') {
        if (padDist > DISMISS_RADIUS && travelState !== TRAVEL_STATES.SPACESHIP_DEPARTING) {
          onTransition(TRAVEL_STATES.SPACESHIP_DEPARTING);
        } else if (boardDist < BOARDING_RADIUS && travelState !== TRAVEL_STATES.NEAR_SPACESHIP) {
          onTransition(TRAVEL_STATES.NEAR_SPACESHIP);
        } else if (boardDist >= BOARDING_RADIUS + 0.5 && travelState === TRAVEL_STATES.NEAR_SPACESHIP) {
          onTransition(TRAVEL_STATES.SPACESHIP_LANDED);
        }
      }

      updateThirdPersonCamera({
        camera,
        robotObj: robotRef.current,
        sceneConfig: sceneCfg,
        delta: dt,
        isMobile,
      });
    } else if (
      (travelState === TRAVEL_STATES.BOARDING || travelState === TRAVEL_STATES.EXITING) &&
      robotRef.current
    ) {
      const rp = robotRef.current.position;
      _lookVec.set(rp.x, rp.y + 1.1, rp.z);
      _camTargetVec.set(
        sceneCfg.landingPad[0] + sceneCfg.boardingOffset[0] * 2.4,
        3.4,
        sceneCfg.landingPad[2] + 5.5
      );
      camera.position.lerp(_camTargetVec, dt * 3);
      camera.lookAt(_lookVec);
    } else if (
      travelState === TRAVEL_STATES.INSIDE_SPACESHIP ||
      travelState === TRAVEL_STATES.DESTINATION_SELECTION ||
      travelState === TRAVEL_STATES.TAKING_OFF ||
      travelState === TRAVEL_STATES.TRAVELLING ||
      travelState === TRAVEL_STATES.LANDING
    ) {
      // Rigidly locked pilot-seat camera (zero lag so dashboard & windshield never slip)
      const [cx, cy, cz] = cockpitPosRef.current;
      const targetPitch =
        travelState === TRAVEL_STATES.TAKING_OFF
          ? 0.16
          : travelState === TRAVEL_STATES.LANDING
          ? -0.09
          : 0;
      cockpitPitchRef.current = THREE.MathUtils.lerp(
        cockpitPitchRef.current,
        targetPitch,
        dt * 3.5
      );
      if (cockpitRef.current) {
        cockpitRef.current.rotation.set(cockpitPitchRef.current, cockpitRotY, 0);
      }

      const isFlight =
        travelState === TRAVEL_STATES.TAKING_OFF ||
        travelState === TRAVEL_STATES.TRAVELLING ||
        travelState === TRAVEL_STATES.LANDING;
      const shakeX = isFlight ? Math.sin(t * 28) * 0.012 : 0;
      const shakeY = isFlight ? Math.cos(t * 34) * 0.009 : 0;

      _euler.set(cockpitPitchRef.current, cockpitRotY, 0, 'YXZ');
      _eyeOffset.set(shakeX, 1.36 + shakeY, 0.45).applyEuler(_euler);
      _lookOffset.set(0, 1.18, -6).applyEuler(_euler);

      camera.position.set(cx + _eyeOffset.x, cy + _eyeOffset.y, cz + _eyeOffset.z);
      camera.lookAt(cx + _lookOffset.x, cy + _lookOffset.y, cz + _lookOffset.z);
    }
  });

  const handleRobotReach = () => {
    if (travelState === TRAVEL_STATES.BOARDING) {
      onTransition(TRAVEL_STATES.INSIDE_SPACESHIP);
    } else if (travelState === TRAVEL_STATES.EXITING) {
      setDoorOpen(false);
      robotAnimRef.current.mode = 'idle';
      robotAnimRef.current.speed = 0;
      onTransition(TRAVEL_STATES.SPACESHIP_LANDED);
    }
  };

  const showCockpit = [
    TRAVEL_STATES.INSIDE_SPACESHIP,
    TRAVEL_STATES.DESTINATION_SELECTION,
    TRAVEL_STATES.TAKING_OFF,
    TRAVEL_STATES.TRAVELLING,
    TRAVEL_STATES.LANDING,
  ].includes(travelState);

  const flightActive = [
    TRAVEL_STATES.TAKING_OFF,
    TRAVEL_STATES.TRAVELLING,
    TRAVEL_STATES.LANDING,
  ].includes(travelState);

  return (
    <>
      {activeScene === 'bvm' && <BVMScene />}
      <Suspense fallback={null}>
        {activeScene === 'garba' && <GarbaScene />}
        {activeScene === 'gslr' && <GSLRScene />}
      </Suspense>

      <LandingPadBeacon position={sceneCfg.landingPad} />

      <HumanoidRobot
        ref={robotRef}
        position={SCENE_CONFIGS.bvm.robotSpawn}
        rotationY={SCENE_CONFIGS.bvm.robotRotY}
        animStateRef={robotAnimRef}
        walkTarget={robotTarget}
        onReachTarget={handleRobotReach}
        visible={robotVisible}
      />

      <Spaceship
        ref={shipRef}
        visible={shipVisible}
        doorOpen={doorOpen}
        cockpitActive={cockpitActive}
        gearDeployed={gearDeployed}
        landingLightsOn={shipVisible}
        enginesThrusting={enginesThrusting}
        showDust={showDust}
        position={[sceneCfg.landingPad[0] + 12, 30, sceneCfg.landingPad[2] + 14]}
      />

      <SpaceshipCockpit
        ref={cockpitRef}
        visible={showCockpit}
        position={cockpitPosRef.current}
        rotationY={cockpitRotY}
        activeScene={activeScene}
        showSelector={travelState === TRAVEL_STATES.DESTINATION_SELECTION}
        flightActive={flightActive}
        isPortrait={isPortrait}
        onSelectDestination={onSelectDestination}
      />

      {flightActive && (
        <>
          <Stars radius={60} depth={30} count={2000} factor={3.2} saturation={0.5} fade speed={2.5} />
          {/* Soft Atmospheric Cloud Layer Visible During Climb & Descent */}
          {[
            [-14, 15, -18],
            [12, 18, -24],
            [-6, 22, -30],
            [16, 14, -12],
          ].map((cPos, idx) => (
            <mesh key={idx} position={cPos} scale={[7, 1.8, 4]}>
              <sphereGeometry args={[1, 12, 10]} />
              <meshStandardMaterial color="#e2e8f0" transparent opacity={0.35} roughness={1} />
            </mesh>
          ))}
        </>
      )}
    </>
  );
}

export function ExperienceCanvas({
  travelState,
  activeScene,
  targetDestination,
  inputRef,
  onTransition,
  onSceneSwitch,
  onSelectDestination,
  onNearPadArrivingChange,
  onWarpFlash,
  onReady,
}) {
  return (
    <div className="canvas-wrapper">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 3.2, 27], fov: 52, near: 0.1, far: 250 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={() => {
          if (onReady) onReady();
        }}
      >
        <SceneDirector
          travelState={travelState}
          activeScene={activeScene}
          targetDestination={targetDestination}
          inputRef={inputRef}
          onTransition={onTransition}
          onSceneSwitch={onSceneSwitch}
          onSelectDestination={onSelectDestination}
          onNearPadArrivingChange={onNearPadArrivingChange}
          onWarpFlash={onWarpFlash}
        />
      </Canvas>
    </div>
  );
}
