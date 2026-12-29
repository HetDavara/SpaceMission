import * as THREE from 'three';
import { resolveRobotCollisions } from './CollisionSystem';

/**
 * Smooth third-person character movement controller with acceleration, deceleration,
 * turning, ground clamping, and collision resolution.
 */
export function stepRobotControl({
  robotObj,
  input,
  velocityRef,
  delta,
  sceneConfig,
  shipParkedPos,
}) {
  if (!robotObj) return { speed: 0, mode: 'idle', hasMoved: false };

  const turnInput = (input.left ? 1 : 0) - (input.right ? 1 : 0);
  const moveInput = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);

  // Smooth turning
  const turnSpeed = 2.35;
  if (turnInput !== 0) {
    robotObj.rotation.y += turnInput * turnSpeed * delta;
  }

  // Smooth forward/backward velocity
  const maxSpeed = input.run && moveInput > 0 ? 5.6 : moveInput < 0 ? 2.4 : 3.5;
  const targetSpeed = moveInput * maxSpeed;
  const accel = moveInput !== 0 ? 9.5 : 11.0;

  velocityRef.current = THREE.MathUtils.lerp(
    velocityRef.current,
    targetSpeed,
    Math.min(1, delta * accel)
  );

  if (Math.abs(velocityRef.current) < 0.04 && moveInput === 0) {
    velocityRef.current = 0;
  }

  const speed = velocityRef.current;
  const absSpeed = Math.abs(speed);

  if (absSpeed > 0.01) {
    const dirX = Math.sin(robotObj.rotation.y);
    const dirZ = Math.cos(robotObj.rotation.y);
    const nextPos = {
      x: robotObj.position.x + dirX * speed * delta,
      z: robotObj.position.z + dirZ * speed * delta,
    };

    const resolved = resolveRobotCollisions(nextPos, 0.48, sceneConfig, shipParkedPos);
    robotObj.position.x = resolved.x;
    robotObj.position.z = resolved.z;
    robotObj.position.y = 0;
  }

  let mode = 'idle';
  if (absSpeed > 4.2) mode = 'run';
  else if (absSpeed > 0.15 || turnInput !== 0) mode = 'walk';

  return {
    speed,
    absSpeed,
    mode,
    hasMoved: absSpeed > 0.25 || turnInput !== 0,
  };
}
