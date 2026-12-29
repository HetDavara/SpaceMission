import * as THREE from 'three';

/**
 * Updates articulated humanoid robot joints for realistic human gait (walk, run, backward),
 * idle breathing/looking, and spaceship boarding/exiting animations.
 */
export function updateRobotPose(refs, state, delta, elapsed) {
  const {
    hips,
    torso,
    neck,
    head,
    leftShoulder,
    leftElbow,
    rightShoulder,
    rightElbow,
    leftHip,
    leftKnee,
    leftAnkle,
    rightHip,
    rightKnee,
    rightAnkle,
  } = refs;

  if (!hips || !torso || !leftHip || !rightHip) return;

  const { mode = 'idle', walkSpeed = 1, walkPhase = 0 } = state;
  const blend = Math.min(1, delta * 10);

  if (mode === 'walk' || mode === 'run' || mode === 'boarding' || mode === 'exiting') {
    const p = walkPhase;
    const isRun = mode === 'run';
    const strideAmp = isRun ? 0.78 : mode === 'boarding' || mode === 'exiting' ? 0.44 : 0.56;
    const armAmp = isRun ? 0.68 : mode === 'boarding' || mode === 'exiting' ? 0.28 : 0.46;
    const forwardLean = isRun ? 0.16 : 0.06;

    const lHipTarget = Math.sin(p) * strideAmp;
    const rHipTarget = Math.sin(p + Math.PI) * strideAmp;

    const kneeAmp = isRun ? 0.95 : 0.72;
    const lKneeTarget = Math.max(0.06, Math.sin(p - 0.55) * kneeAmp + 0.18);
    const rKneeTarget = Math.max(0.06, Math.sin(p + Math.PI - 0.55) * kneeAmp + 0.18);

    const lAnkleTarget = -lHipTarget * 0.35 - lKneeTarget * 0.22;
    const rAnkleTarget = -rHipTarget * 0.35 - rKneeTarget * 0.22;

    const lShoulderTarget = Math.sin(p + Math.PI) * armAmp;
    const rShoulderTarget = Math.sin(p) * armAmp;

    const elbowBase = isRun ? -0.65 : -0.22;
    const lElbowTarget = elbowBase - Math.max(0, Math.sin(p + Math.PI)) * 0.42;
    const rElbowTarget = elbowBase - Math.max(0, Math.sin(p)) * 0.42;

    const bob = Math.abs(Math.sin(p)) * (isRun ? 0.075 : 0.045) * Math.min(1.3, Math.abs(walkSpeed) + 0.3);
    hips.position.y = THREE.MathUtils.lerp(hips.position.y, 0.98 + bob, blend);
    hips.rotation.z = THREE.MathUtils.lerp(hips.rotation.z, Math.sin(p) * 0.035, blend);
    hips.rotation.y = THREE.MathUtils.lerp(hips.rotation.y, Math.cos(p) * 0.055, blend);

    torso.rotation.x = THREE.MathUtils.lerp(torso.rotation.x, forwardLean, blend);
    torso.rotation.y = THREE.MathUtils.lerp(torso.rotation.y, -Math.cos(p) * 0.09, blend);

    if (neck) neck.rotation.x = THREE.MathUtils.lerp(neck.rotation.x, -forwardLean * 0.5, blend);
    if (head) {
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, Math.cos(p) * 0.04, blend);
      head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, Math.sin(p * 2) * 0.025, blend);
    }

    leftHip.rotation.x = THREE.MathUtils.lerp(leftHip.rotation.x, -lHipTarget, blend);
    rightHip.rotation.x = THREE.MathUtils.lerp(rightHip.rotation.x, -rHipTarget, blend);

    leftKnee.rotation.x = THREE.MathUtils.lerp(leftKnee.rotation.x, lKneeTarget, blend);
    rightKnee.rotation.x = THREE.MathUtils.lerp(rightKnee.rotation.x, rKneeTarget, blend);

    if (leftAnkle) leftAnkle.rotation.x = THREE.MathUtils.lerp(leftAnkle.rotation.x, lAnkleTarget, blend);
    if (rightAnkle) rightAnkle.rotation.x = THREE.MathUtils.lerp(rightAnkle.rotation.x, rAnkleTarget, blend);

    if (leftShoulder) {
      leftShoulder.rotation.x = THREE.MathUtils.lerp(leftShoulder.rotation.x, -lShoulderTarget, blend);
      leftShoulder.rotation.z = THREE.MathUtils.lerp(leftShoulder.rotation.z, 0.08, blend);
    }
    if (rightShoulder) {
      rightShoulder.rotation.x = THREE.MathUtils.lerp(rightShoulder.rotation.x, -rShoulderTarget, blend);
      rightShoulder.rotation.z = THREE.MathUtils.lerp(rightShoulder.rotation.z, -0.08, blend);
    }

    if (leftElbow) leftElbow.rotation.x = THREE.MathUtils.lerp(leftElbow.rotation.x, lElbowTarget, blend);
    if (rightElbow) rightElbow.rotation.x = THREE.MathUtils.lerp(rightElbow.rotation.x, rElbowTarget, blend);
  } else {
    // Idle: natural breathing, gentle weight shift, subtle head scan
    const breath = Math.sin(elapsed * 2.1);
    hips.position.y = THREE.MathUtils.lerp(hips.position.y, 0.98 + breath * 0.008, blend);
    hips.rotation.z = THREE.MathUtils.lerp(hips.rotation.z, Math.sin(elapsed * 0.9) * 0.014, blend);
    hips.rotation.y = THREE.MathUtils.lerp(hips.rotation.y, 0, blend);

    torso.rotation.x = THREE.MathUtils.lerp(torso.rotation.x, breath * 0.014, blend);
    torso.rotation.y = THREE.MathUtils.lerp(torso.rotation.y, Math.sin(elapsed * 0.55) * 0.035, blend);

    if (neck) neck.rotation.x = THREE.MathUtils.lerp(neck.rotation.x, 0, blend);
    if (head) {
      head.rotation.y = THREE.MathUtils.lerp(head.rotation.y, Math.sin(elapsed * 0.72) * 0.14, blend);
      head.rotation.x = THREE.MathUtils.lerp(head.rotation.x, Math.sin(elapsed * 1.05) * 0.035, blend);
    }

    leftHip.rotation.x = THREE.MathUtils.lerp(leftHip.rotation.x, 0, blend);
    rightHip.rotation.x = THREE.MathUtils.lerp(rightHip.rotation.x, 0, blend);
    leftKnee.rotation.x = THREE.MathUtils.lerp(leftKnee.rotation.x, 0.04, blend);
    rightKnee.rotation.x = THREE.MathUtils.lerp(rightKnee.rotation.x, 0.04, blend);
    if (leftAnkle) leftAnkle.rotation.x = THREE.MathUtils.lerp(leftAnkle.rotation.x, -0.02, blend);
    if (rightAnkle) rightAnkle.rotation.x = THREE.MathUtils.lerp(rightAnkle.rotation.x, -0.02, blend);

    if (leftShoulder) {
      leftShoulder.rotation.x = THREE.MathUtils.lerp(leftShoulder.rotation.x, 0.03, blend);
      leftShoulder.rotation.z = THREE.MathUtils.lerp(leftShoulder.rotation.z, 0.09 + breath * 0.012, blend);
    }
    if (rightShoulder) {
      rightShoulder.rotation.x = THREE.MathUtils.lerp(rightShoulder.rotation.x, 0.03, blend);
      rightShoulder.rotation.z = THREE.MathUtils.lerp(rightShoulder.rotation.z, -0.09 - breath * 0.012, blend);
    }
    if (leftElbow) leftElbow.rotation.x = THREE.MathUtils.lerp(leftElbow.rotation.x, -0.18, blend);
    if (rightElbow) rightElbow.rotation.x = THREE.MathUtils.lerp(rightElbow.rotation.x, -0.18, blend);
  }
}
