import React, { useMemo } from 'react';
import { RealisticHuman } from '../Common/RealisticHuman';

const TOP_COLORS = ['#1e3a8a', '#0f766e', '#991b1b', '#3730a3', '#b45309', '#334155', '#be185d'];
const BOTTOM_COLORS = ['#1e293b', '#334155', '#0f172a', '#292524'];
const SKIN_TONES = ['#d59c7a', '#c6865c', '#e2b290', '#b37249'];
const HAIR_COLORS = ['#171311', '#271e1a', '#111827'];

/**
 * Natural-proportioned BVM students walking along campus pathways
 * and conversing near the circular fountain plaza.
 */
export function CampusStudents() {
  const students = useMemo(
    () => [
      { pos: [-4.5, 0, 12], mode: 'walk', walkAxis: 'z', walkRange: 5.5, walkSpeed: 0.42, gender: 'male', prop: 'none' },
      { pos: [4.6, 0, 15], mode: 'walk', walkAxis: 'z', walkRange: 5.0, walkSpeed: 0.38, gender: 'female', prop: 'none' },
      { pos: [-10, 0, 0.8], mode: 'walk', walkAxis: 'x', walkRange: 6.5, walkSpeed: 0.36, gender: 'male', prop: 'none' },
      { pos: [9, 0, 0.6], mode: 'walk', walkAxis: 'x', walkRange: 6.0, walkSpeed: 0.4, gender: 'female', prop: 'none' },
      // Conversing near fountain plaza
      { pos: [5.4, 0, 8.1], mode: 'stand', rotY: -2.2, gender: 'female', prop: 'none' },
      { pos: [6.2, 0, 8.7], mode: 'stand', rotY: 0.9, gender: 'male', prop: 'none' },
      { pos: [-5.5, 0, 9.2], mode: 'stand', rotY: 1.4, gender: 'male', prop: 'none' },
    ],
    []
  );

  return (
    <group>
      {students.map((s, idx) => (
        <RealisticHuman
          key={idx}
          position={s.pos}
          rotationY={s.rotY || 0}
          scale={0.95 + (idx % 3) * 0.035}
          gender={s.gender}
          skinTone={SKIN_TONES[idx % SKIN_TONES.length]}
          hairColor={HAIR_COLORS[idx % HAIR_COLORS.length]}
          hairStyle={idx}
          faceSeed={idx + 1}
          topColor={TOP_COLORS[idx % TOP_COLORS.length]}
          bottomColor={BOTTOM_COLORS[idx % BOTTOM_COLORS.length]}
          outfitType="casual"
          mode={s.mode}
          walkAxis={s.walkAxis || 'z'}
          walkRange={s.walkRange || 0}
          walkSpeed={s.walkSpeed || 0.4}
          phaseOffset={idx * 1.4}
          propType={s.prop}
        />
      ))}
    </group>
  );
}
