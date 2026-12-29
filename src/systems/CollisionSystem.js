/**
 * Resolves 2D circle-vs-AABB and circle-vs-circle collisions on the XZ ground plane
 * so the robot never passes through buildings, fountains, stages, or the parked spaceship.
 */
export function resolveRobotCollisions(pos, radius = 0.48, sceneConfig, shipParkedPos = null) {
  let x = pos.x;
  let z = pos.z;

  if (sceneConfig?.bounds) {
    const { minX, maxX, minZ, maxZ } = sceneConfig.bounds;
    x = Math.max(minX + radius, Math.min(maxX - radius, x));
    z = Math.max(minZ + radius, Math.min(maxZ - radius, z));
  }

  const colliders = [...(sceneConfig?.colliders || [])];
  if (shipParkedPos) {
    colliders.push({
      type: 'circle',
      x: shipParkedPos[0],
      z: shipParkedPos[2],
      r: 2.35,
    });
  }

  for (const col of colliders) {
    if (col.type === 'circle') {
      const dx = x - col.x;
      const dz = z - col.z;
      const dist = Math.hypot(dx, dz);
      const minDist = col.r + radius;
      if (dist < minDist && dist > 0.0001) {
        const push = (minDist - dist) / dist;
        x += dx * push;
        z += dz * push;
      }
    } else if (col.type === 'box') {
      const closestX = Math.max(col.minX, Math.min(x, col.maxX));
      const closestZ = Math.max(col.minZ, Math.min(z, col.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = (radius - dist) / dist;
          x += dx * push;
          z += dz * push;
        } else {
          // Inside box fallback: push out along Z
          z = col.maxZ + radius;
        }
      }
    }
  }

  return { x, z };
}
