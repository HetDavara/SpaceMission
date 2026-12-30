import React, { useEffect } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';

/**
 * Reusable GLB/GLTF loader with automatic shadow setup and skeletal animation playback.
 * Place rigged photorealistic .glb models in src/assets/models/ to use with this component.
 */
export function GLBAsset({
  url,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  animationName = null,
  castShadow = true,
  receiveShadow = true,
}) {
  const { scene, animations } = useGLTF(url);
  const { actions, names } = useAnimations(animations, scene);

  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = castShadow;
        child.receiveShadow = receiveShadow;
      }
    });
  }, [scene, castShadow, receiveShadow]);

  useEffect(() => {
    if (!names.length) return;
    const target = animationName && actions[animationName] ? animationName : names[0];
    const action = actions[target];
    if (action) {
      action.reset().fadeIn(0.25).play();
      return () => action.fadeOut(0.25);
    }
  }, [actions, names, animationName]);

  return <primitive object={scene} position={position} rotation={rotation} scale={scale} />;
}
