import React from 'react';

/**
 * Realistic PBR parked campus scooter (metallic painted body, rubber tires,
 * glass windshield & headlight, zero black outlines or cartoon shading).
 */
export function CampusScooter({ position = [7.8, 0, 18.5], rotationY = -0.7, bodyColor = '#1e3a8a' }) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Rear & Front Rubber Tires */}
      {[
        [0, 0.24, -0.58],
        [0, 0.24, 0.62],
      ].map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.24, 0.24, 0.12, 20]} />
            <meshStandardMaterial color="#111827" roughness={0.88} />
          </mesh>
          <mesh rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 0.13, 14]} />
            <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Main Metallic Body */}
      <mesh position={[0, 0.48, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.38, 1.05]} />
        <meshPhysicalMaterial color={bodyColor} metalness={0.45} roughness={0.22} clearcoat={0.8} />
      </mesh>
      {/* Floorboard */}
      <mesh position={[0, 0.26, 0.25]} castShadow>
        <boxGeometry args={[0.38, 0.08, 0.55]} />
        <meshStandardMaterial color="#1e293b" roughness={0.75} />
      </mesh>
      {/* Leather Seat */}
      <mesh position={[0, 0.72, -0.22]} castShadow>
        <boxGeometry args={[0.36, 0.12, 0.68]} />
        <meshStandardMaterial color="#1f2937" roughness={0.7} />
      </mesh>
      {/* Front Apron & Steering Column */}
      <mesh position={[0, 0.64, 0.54]} rotation={[-0.22, 0, 0]} castShadow>
        <boxGeometry args={[0.36, 0.62, 0.22]} />
        <meshPhysicalMaterial color={bodyColor} metalness={0.45} roughness={0.22} clearcoat={0.8} />
      </mesh>
      {/* Handlebars */}
      <mesh position={[0, 0.98, 0.48]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.024, 0.024, 0.62, 10]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.85} roughness={0.25} />
      </mesh>
      {/* Glass Headlight */}
      <mesh position={[0, 0.72, 0.66]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.04, 16]} />
        <meshPhysicalMaterial color="#f8fafc" roughness={0.08} metalness={0.1} emissive="#fef9c3" emissiveIntensity={0.35} />
      </mesh>
    </group>
  );
}
