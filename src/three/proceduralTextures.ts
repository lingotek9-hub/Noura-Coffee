import * as THREE from 'three';

/**
 * Generates a subtle vertical brushed-foil micro-grain map in linear data space
 * so the stand-up coffee pouch catches studio highlights realistically.
 */
export function createBrushedFoilTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#909090';
    ctx.fillRect(0, 0, 256, 256);

    for (let x = 0; x < 256; x += 2) {
      const shade = 120 + Math.floor((Math.sin(x * 0.47) * 0.5 + 0.5) * 44);
      ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
      ctx.fillRect(x, 0, 1, 256);
    }

    for (let i = 0; i < 900; i++) {
      const rx = (i * 73) % 256;
      const ry = (i * 137) % 256;
      const alpha = (i % 5) * 0.025 + 0.02;
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fillRect(rx, ry, 1, 12);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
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
