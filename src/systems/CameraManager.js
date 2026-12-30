import * as THREE from 'three';

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _currentLook = new THREE.Vector3();

/**
 * Smooth third-person game camera that follows behind the robot without clipping
 * through buildings or dipping below the ground.
 */
export function updateThirdPersonCamera({
  camera,
  robotObj,
  sceneConfig,
  delta,
  isMobile = false,
}) {
  if (!camera || !robotObj) return;

  const dist = isMobile ? 6.4 : 5.4;
  const height = isMobile ? 3.0 : 2.55;
  const rotY = robotObj.rotation.y;

  let camX = robotObj.position.x - Math.sin(rotY) * dist;
  let camZ = robotObj.position.z - Math.cos(rotY) * dist;
  let camY = robotObj.position.y + height;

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

  const posAlpha = 1 - Math.exp(-8.5 * delta);
  const lookAlpha = 1 - Math.exp(-11.0 * delta);
  camera.position.lerp(_desiredPos, posAlpha);
  _currentLook.lerp(_desiredTarget, lookAlpha);
  camera.lookAt(_desiredTarget);
}
