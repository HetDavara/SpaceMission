import gsap from 'gsap';

export const SCENE_CAMERA_PRESETS = {
  bvm_aerial: {
    position: [0, 24, 48],
    target: [0, 4.5, 0],
  },
  bvm_entrance: {
    position: [0, 5.2, 27.5],
    target: [0, 4.2, 4],
  },
  garba_aerial: {
    position: [0, 22, 34],
    target: [0, 2.5, 0],
  },
  garba_explore: {
    position: [0, 6.5, 22],
    target: [0, 2.2, 0],
  },
  gslr_aerial: {
    position: [0, 18, 32],
    target: [0, 3.5, -2],
  },
  gslr_explore: {
    position: [0, 5.5, 20],
    target: [0, 3.2, -4],
  },
};

export function transitionCameraTo(camera, controls, preset, duration = 2.4, onComplete) {
  if (!camera || !preset) return null;
  const tl = gsap.timeline({ onComplete });
  tl.to(
    camera.position,
    {
      x: preset.position[0],
      y: preset.position[1],
      z: preset.position[2],
      duration,
      ease: 'power2.inOut',
    },
    0
  );
  if (controls && controls.target) {
    tl.to(
      controls.target,
      {
        x: preset.target[0],
        y: preset.target[1],
        z: preset.target[2],
        duration,
        ease: 'power2.inOut',
        onUpdate: () => controls.update(),
      },
      0
    );
  }
  return tl;
}
