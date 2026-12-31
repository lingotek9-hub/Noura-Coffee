import * as THREE from 'three';

export interface PouchAssembly {
  group: THREE.Group;
  setOpacity: (opacity: number) => void;
  dispose: () => void;
}

export interface PouchTextures {
  stickerTexture: THREE.Texture;
  stickerAlphaMap: THREE.Texture;
  brushedFoilMap: THREE.Texture;
  groundCoffeeColorMap: THREE.Texture;
  groundCoffeeBumpMap: THREE.Texture;
  clearFilmSheenMap: THREE.Texture;
}

/**
 * Normalizes a custom ShapeGeometry's UV coordinates cleanly to [0..1]
 * based on its bounding box so procedural textures & sheen maps fit edge-to-edge.
 */
function normalizeShapeUvs(geo: THREE.ShapeGeometry): void {
  geo.computeBoundingBox();
  const box = geo.boundingBox;
  if (!box) return;
  const sizeX = Math.max(0.0001, box.max.x - box.min.x);
  const sizeY = Math.max(0.0001, box.max.y - box.min.y);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  if (!pos || !uv) return;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) - box.min.x) / sizeX;
    const v = (pos.getY(i) - box.min.y) / sizeY;
    uv.setXY(i, u, v);
  }
  uv.needsUpdate = true;
}

/**
 * Builds the composite stand-up silver metallic zip-lock doypack coffee pouch
 * modeled after Noura Coffee's actual packaging:
 * 1. Brushed silver-aluminum main pouch body (beveled pillowed sides)
 * 2. Wide flat silver top zipper header with left/right V tear notches
 * 3. Double-rail horizontal zip-lock closure track
 * 4. Flat heat-crimped left & right silver side flanges
 * 5. Standing brushed-silver bottom gusset rim
 * 6. Recessed U-curved front window packed with finely ground coffee (البن المسحون)
 * 7. Glossy transparent plastic film layer over the coffee window (depthWrite: false)
 * 8. Centered Noura black-and-gold Nubian label (sticker.png) + back gold medallion
 */
export function createNouraCoffeePouch(textures: PouchTextures): PouchAssembly {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: Array<{ mat: THREE.Material; baseOpacity: number }> = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T, baseOpacity = 1): T => {
    materials.push({ mat: m, baseOpacity });
    return m;
  };

  // Shared PBR brushed silver metallic foil material (mimics real laminated aluminum pouch without blowing out)
  const silverFoilMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x9aa3ad,
      metalness: 0.88,
      roughness: 0.34,
      roughnessMap: textures.brushedFoilMap,
      bumpMap: textures.brushedFoilMap,
      bumpScale: 0.005,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.88,
      transparent: true,
      opacity: 1,
    })
  );

  // Satin metallic silver for flat heat-sealed seams & top header strip
  const silverSeamMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xb2bac2,
      metalness: 0.9,
      roughness: 0.28,
      roughnessMap: textures.brushedFoilMap,
      bumpMap: textures.brushedFoilMap,
      bumpScale: 0.004,
      clearcoat: 0.38,
      clearcoatRoughness: 0.24,
      envMapIntensity: 0.95,
      transparent: true,
      opacity: 1,
    })
  );

  // Darker brushed silver groove for crisp zipper track contrast
  const silverGrooveMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x5c646d,
      metalness: 0.78,
      roughness: 0.42,
      transparent: true,
      opacity: 1,
    })
  );

  const goldAccentMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      metalness: 0.92,
      roughness: 0.22,
      clearcoat: 0.78,
      clearcoatRoughness: 0.16,
      transparent: true,
      opacity: 1,
    })
  );

  // 1. Primary Silver Foil Body (slightly wider base tapering gently upward like a doypack)
  const bodyBottomW = 1.62;
  const bodyTopW = 1.54;
  const bodyBottomY = -1.1;
  const bodyTopY = 0.82;
  const bodyR = 0.12;

  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-bodyBottomW / 2 + bodyR, bodyBottomY);
  bodyShape.lineTo(bodyBottomW / 2 - bodyR, bodyBottomY);
  bodyShape.quadraticCurveTo(bodyBottomW / 2, bodyBottomY, bodyBottomW / 2, bodyBottomY + bodyR);
  bodyShape.lineTo(bodyTopW / 2, bodyTopY);
  bodyShape.lineTo(-bodyTopW / 2, bodyTopY);
  bodyShape.lineTo(-bodyBottomW / 2, bodyBottomY + bodyR);
  bodyShape.quadraticCurveTo(-bodyBottomW / 2, bodyBottomY, -bodyBottomW / 2 + bodyR, bodyBottomY);

  const bodyGeo = trackGeo(
    new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.3,
      bevelEnabled: true,
      bevelThickness: 0.085,
      bevelSize: 0.06,
      bevelSegments: 5,
      curveSegments: 16,
    })
  );
  bodyGeo.translate(0, 0, -0.15);

  const bodyMesh = new THREE.Mesh(bodyGeo, silverFoilMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // 2. Wide Flat Silver Top Header Strip with Left & Right V Tear Notches (seated cleanly atop body bevel)
  const headerTopY = 1.26;
  const headerBottomY = 0.8;
  const headerW = 1.66;
  const notchY = 1.1;
  const notchH = 0.036;
  const notchDepth = 0.055;

  const headerShape = new THREE.Shape();
  headerShape.moveTo(-headerW / 2, headerBottomY);
  headerShape.lineTo(headerW / 2, headerBottomY);
  headerShape.lineTo(headerW / 2, notchY - notchH);
  headerShape.lineTo(headerW / 2 - notchDepth, notchY);
  headerShape.lineTo(headerW / 2, notchY + notchH);
  headerShape.lineTo(headerW / 2, headerTopY);
  headerShape.lineTo(-headerW / 2, headerTopY);
  headerShape.lineTo(-headerW / 2, notchY + notchH);
  headerShape.lineTo(-headerW / 2 + notchDepth, notchY);
  headerShape.lineTo(-headerW / 2, notchY - notchH);
  headerShape.closePath();

  const headerGeo = trackGeo(
    new THREE.ExtrudeGeometry(headerShape, {
      depth: 0.075,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    })
  );
  headerGeo.translate(0, 0, -0.0375);
  const headerMesh = new THREE.Mesh(headerGeo, silverSeamMat);
  headerMesh.castShadow = true;
  group.add(headerMesh);

  // 3. Prominent Horizontal Zip-Lock Closure Rails (front & back, clear above bevel edge)
  const zipRailGeo = trackGeo(new THREE.BoxGeometry(1.56, 0.022, 0.024));
  const zipGrooveGeo = trackGeo(new THREE.BoxGeometry(1.56, 0.02, 0.018));
  const zipFrontTop = new THREE.Mesh(zipRailGeo, silverSeamMat);
  zipFrontTop.position.set(0, 0.985, 0.058);
  const zipFrontMid = new THREE.Mesh(zipGrooveGeo, silverGrooveMat);
  zipFrontMid.position.set(0, 0.964, 0.055);
  const zipFrontBot = new THREE.Mesh(zipRailGeo, silverSeamMat);
  zipFrontBot.position.set(0, 0.943, 0.058);

  const zipBackTop = zipFrontTop.clone();
  zipBackTop.position.z = -0.058;
  const zipBackMid = zipFrontMid.clone();
  zipBackMid.position.z = -0.055;
  const zipBackBot = zipFrontBot.clone();
  zipBackBot.position.z = -0.058;

  group.add(zipFrontTop, zipFrontMid, zipFrontBot, zipBackTop, zipBackMid, zipBackBot);

  // Subtle horizontal metallic crimp shadow strip sealing header to body
  const crimpLineGeo = trackGeo(new THREE.BoxGeometry(1.62, 0.024, 0.095));
  const crimpLine = new THREE.Mesh(crimpLineGeo, silverGrooveMat);
  crimpLine.position.set(0, 0.875, 0);
  group.add(crimpLine);

  // 4. Flat Heat-Crimped Left & Right Silver Side Flanges
  const flangeGeo = trackGeo(new THREE.BoxGeometry(0.11, 2.02, 0.075));
  const leftFlange = new THREE.Mesh(flangeGeo, silverSeamMat);
  leftFlange.position.set(-0.835, -0.14, 0);
  leftFlange.rotation.z = -0.028;

  const rightFlange = new THREE.Mesh(flangeGeo, silverSeamMat);
  rightFlange.position.set(0.835, -0.14, 0);
  rightFlange.rotation.z = 0.028;
  group.add(leftFlange, rightFlange);

  // 5. Contoured Standing Silver Bottom Gusset Rim
  const bottomRimGeo = trackGeo(new THREE.CylinderGeometry(0.22, 0.25, 1.56, 24));
  bottomRimGeo.rotateZ(Math.PI / 2);
  const bottomRim = new THREE.Mesh(bottomRimGeo, silverSeamMat);
  bottomRim.position.set(0, -1.11, 0);
  bottomRim.scale.set(1, 0.44, 0.96);
  bottomRim.castShadow = true;
  group.add(bottomRim);

  // 6. Signature U-Curved Front Window packed with finely ground coffee (البن المسحون)
  const winW = 1.44;
  const winTopY = 0.74;
  const winSideBottomY = -0.68;
  const winLowestY = -1.07;

  const windowShape = new THREE.Shape();
  windowShape.moveTo(-winW / 2, winTopY);
  windowShape.lineTo(winW / 2, winTopY);
  windowShape.lineTo(winW / 2 + 0.03, winSideBottomY);
  windowShape.bezierCurveTo(
    winW / 2 + 0.03,
    winLowestY + 0.06,
    winW * 0.28,
    winLowestY,
    0,
    winLowestY
  );
  windowShape.bezierCurveTo(
    -winW * 0.28,
    winLowestY,
    -winW / 2 - 0.03,
    winLowestY + 0.06,
    -winW / 2 - 0.03,
    winSideBottomY
  );
  windowShape.closePath();

  const groundCoffeeGeo = trackGeo(new THREE.ShapeGeometry(windowShape, 24));
  normalizeShapeUvs(groundCoffeeGeo);

  const groundCoffeeMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.groundCoffeeColorMap,
      bumpMap: textures.groundCoffeeBumpMap,
      bumpScale: 0.028,
      color: 0xffffff,
      roughness: 0.88,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  const groundCoffeeMesh = new THREE.Mesh(groundCoffeeGeo, groundCoffeeMat);
  groundCoffeeMesh.position.set(0, 0, 0.236);
  groundCoffeeMesh.renderOrder = 1;
  group.add(groundCoffeeMesh);

  // Subtle recessed silver inner lip framing the clear window
  const trimShape = new THREE.Shape();
  const trimPad = 0.015;
  trimShape.moveTo(-winW / 2 - trimPad, winTopY + trimPad);
  trimShape.lineTo(winW / 2 + trimPad, winTopY + trimPad);
  trimShape.lineTo(winW / 2 + 0.03 + trimPad, winSideBottomY);
  trimShape.bezierCurveTo(
    winW / 2 + 0.03 + trimPad,
    winLowestY + 0.05,
    winW * 0.28,
    winLowestY - trimPad,
    0,
    winLowestY - trimPad
  );
  trimShape.bezierCurveTo(
    -winW * 0.28,
    winLowestY - trimPad,
    -winW / 2 - 0.03 - trimPad,
    winLowestY + 0.05,
    -winW / 2 - 0.03 - trimPad,
    winSideBottomY
  );
  trimShape.closePath();
  trimShape.holes.push(windowShape);

  const trimGeo = trackGeo(new THREE.ShapeGeometry(trimShape, 24));
  const trimMesh = new THREE.Mesh(trimGeo, silverSeamMat);
  trimMesh.position.set(0, 0, 0.239);
  trimMesh.renderOrder = 2;
  group.add(trimMesh);

  // 7. Glossy Clear Plastic Film Layer over the ground coffee window
  const clearFilmGeo = trackGeo(new THREE.ShapeGeometry(windowShape, 24));
  normalizeShapeUvs(clearFilmGeo);

  const clearFilmMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: textures.clearFilmSheenMap,
      color: 0xffffff,
      roughness: 0.08,
      metalness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.4,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
    }),
    0.28
  );

  const clearFilmMesh = new THREE.Mesh(clearFilmGeo, clearFilmMat);
  clearFilmMesh.position.set(0, 0, 0.242);
  clearFilmMesh.renderOrder = 3;
  group.add(clearFilmMesh);

  // 8. Enlarged 1:1 Die-Cut Front Black & Gold Nubian Sticker Label (sticker.png)
  // Sized 1.32x1.32 to fill ~89% of the U-curved window cleanly while keeping
  // ground coffee visible along the sides and bottom curve (zero rim clipping).
  const frontLabelGeo = trackGeo(new THREE.PlaneGeometry(1.32, 1.32));
  const frontLabelMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.stickerTexture,
      alphaMap: textures.stickerAlphaMap,
      alphaTest: 0.08,
      color: 0xffffff,
      roughness: 0.54,
      metalness: 0.16,
      transparent: true,
      opacity: 1,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    })
  );
  const frontLabelMesh = new THREE.Mesh(frontLabelGeo, frontLabelMat);
  frontLabelMesh.position.set(0, -0.02, 0.247);
  frontLabelMesh.renderOrder = 4;
  group.add(frontLabelMesh);

  // Back Brushed-Gold Circular Medallion Emblem on silver back panel
  const backMedallionGeo = trackGeo(new THREE.RingGeometry(0.24, 0.31, 32));
  const backMedallion = new THREE.Mesh(backMedallionGeo, goldAccentMat);
  backMedallion.position.set(0, -0.02, -0.238);
  backMedallion.rotation.y = Math.PI;
  group.add(backMedallion);

  return {
    group,
    setOpacity: (opacity: number) => {
      const clamped = Math.max(0, Math.min(1, opacity));
      group.visible = clamped > 0.015;
      materials.forEach(({ mat, baseOpacity }) => {
        mat.opacity = clamped * baseOpacity;
      });
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach(({ mat }) => mat.dispose());
    },
  };
}
