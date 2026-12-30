import * as THREE from 'three';

let cachedAssets = null;

/**
 * Creates a centered beveled box geometry using ExtrudeGeometry for realistic
 * architectural chamfers that catch natural sunlight highlights.
 */
export function createBeveledBox(width, height, depth, bevel = 0.03) {
  const hw = Math.max(0.01, width / 2 - bevel);
  const hh = Math.max(0.01, height / 2 - bevel);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.01, depth - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function makeTexturePair(size, drawFn, repeatX = 1, repeatY = 1) {
  const albedoC = document.createElement('canvas');
  albedoC.width = size;
  albedoC.height = size;
  const roughC = document.createElement('canvas');
  roughC.width = size;
  roughC.height = size;

  drawFn(albedoC.getContext('2d'), roughC.getContext('2d'), size);

  const map = new THREE.CanvasTexture(albedoC);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeatX, repeatY);
  map.anisotropy = 8;

  const roughnessMap = new THREE.CanvasTexture(roughC);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatX, repeatY);
  roughnessMap.anisotropy = 8;

  return { map, roughnessMap };
}

export function getBVMTextures() {
  if (cachedAssets) return cachedAssets;

  // 1. Cream Plaster Wall (subtle weathering, plaster grain, roughness variation)
  const wall = makeTexturePair(
    512,
    (aCtx, rCtx, s) => {
      const grad = aCtx.createLinearGradient(0, 0, 0, s);
      grad.addColorStop(0, '#e5d1a7');
      grad.addColorStop(0.15, '#eddab4');
      grad.addColorStop(0.85, '#ead6ae');
      grad.addColorStop(1, '#d9c296'); // Subtle ground-level weathering
      aCtx.fillStyle = grad;
      aCtx.fillRect(0, 0, s, s);

      rCtx.fillStyle = '#d4d4d4'; // ~0.83 roughness base
      rCtx.fillRect(0, 0, s, s);

      for (let i = 0; i < 4500; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const al = Math.random() * 0.05;
        aCtx.fillStyle = Math.random() > 0.5 ? `rgba(140,105,60,${al})` : `rgba(255,250,235,${al})`;
        aCtx.fillRect(x, y, 3, 3);

        const rv = 195 + Math.floor(Math.random() * 50);
        rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
        rCtx.fillRect(x, y, 4, 4);
      }
    },
    6,
    1
  );

  // 2. Sandstone / Concrete Plinth & Coping
  const stone = makeTexturePair(
    256,
    (aCtx, rCtx, s) => {
      aCtx.fillStyle = '#cbbba0';
      aCtx.fillRect(0, 0, s, s);
      rCtx.fillStyle = '#e0e0e0';
      rCtx.fillRect(0, 0, s, s);
      for (let i = 0; i < 2000; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        aCtx.fillStyle = Math.random() > 0.5 ? 'rgba(90,75,55,0.08)' : 'rgba(255,250,240,0.08)';
        aCtx.fillRect(x, y, 3, 2);
      }
    },
    6,
    2
  );

  // 3. Interlocking Campus Paver Tiles (with subtle center wear)
  const paver = makeTexturePair(
    256,
    (aCtx, rCtx, s) => {
      aCtx.fillStyle = '#9e6b56';
      aCtx.fillRect(0, 0, s, s);
      rCtx.fillStyle = '#dcdcdc';
      rCtx.fillRect(0, 0, s, s);

      for (let y = 0; y < s; y += 32) {
        const offset = (y / 32) % 2 === 0 ? 0 : 32;
        for (let x = -32; x < s; x += 64) {
          const shade = 148 + Math.floor(Math.random() * 18);
          aCtx.fillStyle = `rgb(${shade}, ${Math.floor(shade * 0.68)}, ${Math.floor(shade * 0.54)})`;
          aCtx.fillRect(x + offset + 2, y + 2, 60, 28);

          const rv = 200 + Math.floor(Math.random() * 40);
          rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
          rCtx.fillRect(x + offset + 2, y + 2, 60, 28);
        }
      }
    },
    6,
    14
  );

  // 4. Organic Grass Lawn
  const grass = makeTexturePair(
    256,
    (aCtx, rCtx, s) => {
      aCtx.fillStyle = '#387b36';
      aCtx.fillRect(0, 0, s, s);
      rCtx.fillStyle = '#f0f0f0';
      rCtx.fillRect(0, 0, s, s);
      for (let i = 0; i < 3200; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        aCtx.fillStyle = Math.random() > 0.5 ? 'rgba(30,80,28,0.38)' : 'rgba(110,175,70,0.28)';
        aCtx.fillRect(x, y, 2, 5);
      }
    },
    22,
    22
  );

  // 5. Full College Name Banner (1280x220 crisp high-contrast)
  const eCanvas = document.createElement('canvas');
  eCanvas.width = 1280;
  eCanvas.height = 220;
  const eCtx = eCanvas.getContext('2d');
  eCtx.fillStyle = '#14224a';
  eCtx.fillRect(0, 0, 1280, 220);
  eCtx.strokeStyle = '#d4af37';
  eCtx.lineWidth = 8;
  eCtx.strokeRect(10, 10, 1260, 200);
  eCtx.fillStyle = '#fef3c7';
  eCtx.font = 'bold 50px Georgia, serif';
  eCtx.textAlign = 'center';
  eCtx.textBaseline = 'middle';
  eCtx.fillText('BIRLA VISHVAKARMA MAHAVIDYALAYA', 640, 88);
  eCtx.fillStyle = '#fbbf24';
  eCtx.font = '600 24px sans-serif';
  eCtx.fillText('ENGINEERING COLLEGE • VALLABH VIDYANAGAR • EST. 1948', 640, 156);
  const bannerMap = new THREE.CanvasTexture(eCanvas);
  bannerMap.colorSpace = THREE.SRGBColorSpace;
  bannerMap.anisotropy = 8;

  // 6. Clock Face
  const cCanvas = document.createElement('canvas');
  cCanvas.width = 256;
  cCanvas.height = 256;
  const cCtx = cCanvas.getContext('2d');
  cCtx.fillStyle = '#fafaf9';
  cCtx.beginPath();
  cCtx.arc(128, 128, 118, 0, Math.PI * 2);
  cCtx.fill();
  cCtx.strokeStyle = '#57534e';
  cCtx.lineWidth = 10;
  cCtx.stroke();
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    cCtx.save();
    cCtx.translate(128, 128);
    cCtx.rotate(ang);
    cCtx.fillStyle = '#1c1917';
    cCtx.fillRect(-3, -100, 6, 16);
    cCtx.restore();
  }
  cCtx.strokeStyle = '#1c1917';
  cCtx.lineWidth = 7;
  cCtx.lineCap = 'round';
  cCtx.beginPath();
  cCtx.moveTo(128, 128);
  cCtx.lineTo(128, 56);
  cCtx.stroke();
  cCtx.lineWidth = 5;
  cCtx.beginPath();
  cCtx.moveTo(128, 128);
  cCtx.lineTo(182, 148);
  cCtx.stroke();
  const clockMap = new THREE.CanvasTexture(cCanvas);
  clockMap.colorSpace = THREE.SRGBColorSpace;

  cachedAssets = { wall, stone, paver, grass, bannerMap, clockMap };
  return cachedAssets;
}
