import * as THREE from 'three';

/**
 * Generates a subtle vertical brushed-foil micro-grain map with soft diagonal
 * aluminum crinkle variations in linear data space so the silver stand-up pouch
 * catches studio highlights realistically.
 */
export function createBrushedFoilTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#9a9a9a';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle vertical metallic brush lines
    for (let x = 0; x < 256; x += 2) {
      const shade = 135 + Math.floor((Math.sin(x * 0.43) * 0.5 + 0.5) * 48);
      ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
      ctx.fillRect(x, 0, 1, 256);
    }

    // Soft laminated foil sheen wave bands
    for (let i = 0; i < 6; i++) {
      const grad = ctx.createLinearGradient(i * 42, 0, i * 42 + 70, 256);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.5, i % 2 === 0 ? 'rgba(255,255,255,0.16)' : 'rgba(40,40,40,0.12)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
    }

    for (let i = 0; i < 900; i++) {
      const rx = (i * 73) % 256;
      const ry = (i * 137) % 256;
      const alpha = (i % 5) * 0.02 + 0.015;
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fillRect(rx, ry, 1, 14);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1.5, 1.5);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates paired procedural CanvasTextures representing freshly ground Sudanese
 * roasted coffee (البن المسحون) viewed through a clear pouch window, complete with
 * multi-scale espresso/caramel granules, chaff flecks, inner pouch fold AO, and
 * a matching linear bump map.
 */
export function createGroundCoffeeTextures(): {
  colorMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  // Deterministic PRNG so the coffee grind looks identical across loads
  let seed = 42197;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  if (cCtx && bCtx) {
    // Rich dark roasted ground coffee base
    cCtx.fillStyle = '#24130a';
    cCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#505050';
    bCtx.fillRect(0, 0, size, size);

    // Subtle soft mounds for organic packed powder feel
    for (let i = 0; i < 180; i++) {
      const mx = rand() * size;
      const my = rand() * size;
      const mr = 14 + rand() * 34;
      const light = rand() > 0.45;
      const mGrad = cCtx.createRadialGradient(mx, my, 1, mx, my, mr);
      mGrad.addColorStop(0, light ? 'rgba(92, 52, 28, 0.22)' : 'rgba(18, 9, 4, 0.28)');
      mGrad.addColorStop(1, 'rgba(36, 19, 10, 0)');
      cCtx.fillStyle = mGrad;
      cCtx.beginPath();
      cCtx.arc(mx, my, mr, 0, Math.PI * 2);
      cCtx.fill();

      const bGrad = bCtx.createRadialGradient(mx, my, 1, mx, my, mr);
      bGrad.addColorStop(0, light ? 'rgba(200,200,200,0.2)' : 'rgba(40,40,40,0.2)');
      bGrad.addColorStop(1, 'rgba(128,128,128,0)');
      bCtx.fillStyle = bGrad;
      bCtx.beginPath();
      bCtx.arc(mx, my, mr, 0, Math.PI * 2);
      bCtx.fill();
    }

    // Fine-to-medium ground coffee granules (palette from dark roast to warm roasted chaff)
    const grindColors = [
      '#1a0c06',
      '#28140a',
      '#361c0f',
      '#462514',
      '#58301a',
      '#6b3c21',
      '#30180c',
      '#201007',
      '#7a4827',
    ];

    for (let i = 0; i < 28000; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const r = rand() < 0.72 ? 0.9 + rand() * 1.5 : 1.6 + rand() * 2.2;
      const col = grindColors[Math.floor(rand() * grindColors.length)];
      cCtx.fillStyle = col;
      cCtx.fillRect(x, y, r, r * (0.75 + rand() * 0.5));

      const gray = 35 + Math.floor(rand() * 210);
      bCtx.fillStyle = `rgb(${gray},${gray},${gray})`;
      bCtx.fillRect(x, y, r, r);
    }

    // Occasional bright warm roasted chaff flecks characteristic of finely ground Sudanese coffee
    for (let i = 0; i < 1600; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const w = 1.2 + rand() * 2.1;
      const h = 0.8 + rand() * 1.4;
      cCtx.fillStyle = rand() > 0.35 ? 'rgba(162, 108, 60, 0.55)' : 'rgba(196, 140, 82, 0.42)';
      cCtx.fillRect(x, y, w, h);

      bCtx.fillStyle = 'rgb(235,235,235)';
      bCtx.fillRect(x, y, w, h);
    }

    // Natural inner pouch edge darkening (ambient occlusion near silver seams & curved bottom)
    const edgeGradX = cCtx.createLinearGradient(0, 0, size, 0);
    edgeGradX.addColorStop(0, 'rgba(8, 4, 2, 0.58)');
    edgeGradX.addColorStop(0.14, 'rgba(8, 4, 2, 0)');
    edgeGradX.addColorStop(0.86, 'rgba(8, 4, 2, 0)');
    edgeGradX.addColorStop(1, 'rgba(8, 4, 2, 0.58)');
    cCtx.fillStyle = edgeGradX;
    cCtx.fillRect(0, 0, size, size);

    const edgeGradY = cCtx.createLinearGradient(0, 0, 0, size);
    edgeGradY.addColorStop(0, 'rgba(10, 5, 2, 0.65)');
    edgeGradY.addColorStop(0.12, 'rgba(10, 5, 2, 0)');
    edgeGradY.addColorStop(0.84, 'rgba(10, 5, 2, 0)');
    edgeGradY.addColorStop(1, 'rgba(8, 3, 1, 0.62)');
    cCtx.fillStyle = edgeGradY;
    cCtx.fillRect(0, 0, size, size);
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

/**
 * Generates a subtle glossy diagonal plastic film highlight texture for the
 * clear front window so it visibly reads as transparent laminated film over coffee.
 */
export function createClearFilmSheenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);

    const sheen1 = ctx.createLinearGradient(0, 0, 256, 256);
    sheen1.addColorStop(0, 'rgba(255,255,255,0.28)');
    sheen1.addColorStop(0.18, 'rgba(255,255,255,0.06)');
    sheen1.addColorStop(0.32, 'rgba(255,255,255,0.22)');
    sheen1.addColorStop(0.42, 'rgba(255,255,255,0.02)');
    sheen1.addColorStop(0.75, 'rgba(255,255,255,0.14)');
    sheen1.addColorStop(1, 'rgba(255,255,255,0.04)');
    ctx.fillStyle = sheen1;
    ctx.fillRect(0, 0, 256, 256);

    // Subtle crisp vertical specular reflections on curved bag edges
    const leftGloss = ctx.createLinearGradient(0, 0, 56, 0);
    leftGloss.addColorStop(0, 'rgba(255,255,255,0.45)');
    leftGloss.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = leftGloss;
    ctx.fillRect(0, 0, 56, 256);

    const rightGloss = ctx.createLinearGradient(200, 0, 256, 0);
    rightGloss.addColorStop(0, 'rgba(255,255,255,0)');
    rightGloss.addColorStop(1, 'rgba(255,255,255,0.42)');
    ctx.fillStyle = rightGloss;
    ctx.fillRect(200, 0, 56, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a crisp linear die-cut alphaMask matching the gold-framed rounded
 * rectangle and protruding top circular medallion arch of sticker.png so no
 * black outer corners appear over the ground-coffee window.
 */
export function createStickerAlphaMap(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Transparent black outside the sticker contour
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = '#ffffff';

    // Main rounded rectangular label body matching the gold outer frame
    const left = size * 0.011;
    const right = size * 0.989;
    const top = size * 0.092;
    const bottom = size * 0.992;
    const radius = size * 0.036;

    ctx.beginPath();
    ctx.moveTo(left + radius, top);
    ctx.lineTo(right - radius, top);
    ctx.quadraticCurveTo(right, top, right, top + radius);
    ctx.lineTo(right, bottom - radius);
    ctx.quadraticCurveTo(right, bottom, right - radius, bottom);
    ctx.lineTo(left + radius, bottom);
    ctx.quadraticCurveTo(left, bottom, left, bottom - radius);
    ctx.lineTo(left, top + radius);
    ctx.quadraticCurveTo(left, top, left + radius, top);
    ctx.closePath();
    ctx.fill();

    // Top arched circular gold medallion emblem
    ctx.beginPath();
    ctx.arc(size * 0.5, size * 0.114, size * 0.112, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a soft radial contact shadow disc texture so the floating pouch
 * stays visually grounded above the espresso stage.
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(6, 2, 1, 0.72)');
    grad.addColorStop(0.45, 'rgba(10, 4, 1, 0.36)');
    grad.addColorStop(1, 'rgba(10, 4, 1, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Sculpts a roasted coffee bean geometry by shaping an ellipsoid with a subtle
 * flat underside and characteristic central cleft crease.
 */
export function createCoffeeBeanGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.068, 16, 12);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i) * 1.42; // elongate bean length
    let z = pos.getZ(i) * 0.74; // flatten slightly

    // Flatten the cleft side and carve a gentle longitudinal crease
    if (z > 0) {
      z *= 0.65;
      const centerDist = Math.abs(x);
      if (centerDist < 0.024) {
        const crease = (1 - centerDist / 0.024) * 0.024;
        z -= crease * Math.cos((y / 0.11) * 0.8);
      }
    }

    // Subtle natural S-curve twist along the cleft
    x += Math.sin(y * 16) * 0.004;

    pos.setXYZ(i, x, y, z);
  }

  geo.computeVertexNormals();
  return geo;
}
