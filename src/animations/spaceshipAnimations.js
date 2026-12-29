import gsap from 'gsap';

/**
 * Realistic spaceplane glideslope landing:
 * approaches along a shallow glide path, aligns with landing direction,
 * flares nose slightly, touches down gently at ty, and compresses suspension.
 */
export function animateSpaceshipDescent(
  shipGroup,
  landingPad = [-16.5, 0.55, 22.5],
  shipRotY = 0.42,
  onDustStart,
  onComplete
) {
  if (!shipGroup) return null;
  const [tx, ty, tz] = landingPad;

  // Approach from high & behind along glide path
  const sinR = Math.sin(shipRotY);
  const cosR = Math.cos(shipRotY);
  shipGroup.position.set(tx - sinR * 22 + 8, 18, tz - cosR * 22 + 12);
  shipGroup.rotation.set(0.14, shipRotY - 0.18, -0.08);
  shipGroup.visible = true;

  const tl = gsap.timeline({ onComplete });

  // Phase 1: Shallow glideslope approach & alignment
  tl.to(shipGroup.position, {
    x: tx - sinR * 4.5,
    y: ty + 2.4,
    z: tz - cosR * 4.5,
    duration: 2.3,
    ease: 'power2.out',
  })
    .to(
      shipGroup.rotation,
      {
        x: -0.08, // Slight landing flare
        y: shipRotY,
        z: 0,
        duration: 2.1,
        ease: 'power2.out',
      },
      0
    )
    .add(() => {
      if (onDustStart) onDustStart();
    }, 2.2)
    // Phase 2: Gentle touchdown on landing pad
    .to(shipGroup.position, {
      x: tx,
      y: ty - 0.06, // Slight suspension compression
      z: tz,
      duration: 1.1,
      ease: 'power2.out',
    })
    .to(
      shipGroup.rotation,
      {
        x: 0,
        y: shipRotY,
        z: 0,
        duration: 0.9,
        ease: 'power2.out',
      },
      '-=0.9'
    )
    // Phase 3: Suspension rebound settle flush on ground
    .to(shipGroup.position, {
      y: ty,
      duration: 0.35,
      ease: 'sine.out',
    });

  return tl;
}

/**
 * Animates spaceplane departure into the sky.
 */
export function animateSpaceshipTakeoff(shipGroup, landingPad = [-16.5, 0.55, 22.5], onComplete) {
  if (!shipGroup) return null;
  const [tx, ty, tz] = landingPad;
  const tl = gsap.timeline({ onComplete });

  tl.to(shipGroup.position, {
    y: ty + 4.5,
    duration: 1.25,
    ease: 'power2.inOut',
  })
    .to(
      shipGroup.rotation,
      {
        x: -0.22,
        duration: 1.0,
        ease: 'power2.inOut',
      },
      0.25
    )
    .to(shipGroup.position, {
      x: tx - 12,
      y: ty + 36,
      z: tz - 24,
      duration: 2.0,
      ease: 'power3.in',
    });

  return tl;
}
