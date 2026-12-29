import * as THREE from 'three';

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();

/**
 * Smooth third-person game camera that follows behind the robot without clipping
 * through buildings or dipping below the ground.
 */
export function updateThirdPersonCamera({
  camera,
  controls,
  robotObj,
  sceneConfig,
  delta,
  isMobile = false,
}) {
  if (!camera || !robotObj) return;

  const dist = isMobile ? 6.4 : 5.4;
  const height = isMobile ? 3.0 : 2.55;
  const rotY = robotObj.rotation.y;

  // Position behind the robot (robot faces +Z in local space)
  let camX = robotObj.position.x - Math.sin(rotY) * dist;
  let camZ = robotObj.position.z - Math.cos(rotY) * dist;
  let camY = robotObj.position.y + height;

  // Clamp camera inside scene bounds so it doesn't clip behind walls/buildings
  if (sceneConfig?.bounds) {
    camX = Math.max(sceneConfig.bounds.minX + 1.5, Math.min(sceneConfig.bounds.maxX - 1.5, camX));
    camZ = Math.max(sceneConfig.bounds.minZ - 1.5, Math.min(sceneConfig.bounds.maxZ + 3.5, camZ));
  }
  camY = Math.max(1.3, camY);

  _desiredPos.set(camX, camY, camZ);
  _desiredTarget.set(
    robotObj.position.x + Math.sin(rotY) * 1.4,
    robotObj.position.y + 1.35,
    robotObj.position.z + Math.cos(rotY) * 1.4
  );

  const lerpFactor = Math.min(1, delta * 5.8);
  camera.position.lerp(_desiredPos, lerpFactor);

  if (controls && controls.target) {
    controls.target.lerp(_desiredTarget, Math.min(1, delta * 7.5));
    controls.update();
  } else {
    camera.lookAt(_desiredTarget);
  }
}
