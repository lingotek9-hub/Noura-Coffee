import * as THREE from 'three';

export interface PouchAssembly {
  group: THREE.Group;
  setOpacity: (opacity: number) => void;
  dispose: () => void;
}

/**
 * Builds a 7-part composite procedural stand-up foil coffee pouch for Noura Coffee:
 * 1. Beveled main espresso-satin foil pouch body
 * 2. Contoured standing bottom gusset base (tucked cleanly inside silhouette)
 * 3. Left & right heat-crimped side seams
 * 4. Top folded tear-notch header strip aligned flush with shoulder bevels
 * 5. Prominent brushed gold zip-lock closure bar
 * 6. Front printed label using sticker.png (crisp SRGB, low glare) + back medallion
 * 7. Two-piece degassing aroma valve
 */
export function createNouraCoffeePouch(
  stickerTexture: THREE.Texture,
  brushedFoilMap: THREE.Texture
): PouchAssembly {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // 1. Primary Foil Body (rich dark espresso-black satin foil)
  const bodyW = 1.66;
  const bodyH = 2.18;
  const r = 0.14;
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-bodyW / 2 + r, -bodyH / 2);
  bodyShape.lineTo(bodyW / 2 - r, -bodyH / 2);
  bodyShape.quadraticCurveTo(bodyW / 2, -bodyH / 2, bodyW / 2, -bodyH / 2 + r);
  bodyShape.lineTo(bodyW / 2 - 0.04, bodyH / 2 - r);
  bodyShape.quadraticCurveTo(bodyW / 2 - 0.04, bodyH / 2, bodyW / 2 - 0.04 - r, bodyH / 2);
  bodyShape.lineTo(-bodyW / 2 + 0.04 + r, bodyH / 2);
  bodyShape.quadraticCurveTo(-bodyW / 2 + 0.04, bodyH / 2, -bodyW / 2 + 0.04, bodyH / 2 - r);
  bodyShape.lineTo(-bodyW / 2, -bodyH / 2 + r);
  bodyShape.quadraticCurveTo(-bodyW / 2, -bodyH / 2, -bodyW / 2 + r, -bodyH / 2);

  const bodyGeo = trackGeo(
    new THREE.ExtrudeGeometry(bodyShape, {
      depth: 0.32,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.07,
      bevelSegments: 5,
      curveSegments: 16,
    })
  );
  bodyGeo.center();

  const foilMaterial = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x120804,
      metalness: 0.38,
      roughness: 0.46,
      roughnessMap: brushedFoilMap,
      bumpMap: brushedFoilMap,
      bumpScale: 0.003,
      clearcoat: 0.32,
      clearcoatRoughness: 0.28,
      transparent: true,
      opacity: 1,
    })
  );

  const bodyMesh = new THREE.Mesh(bodyGeo, foilMaterial);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  // 2. Standing Bottom Gusset Base (tucked flush beneath curved corners)
  const baseGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.27, 1.48, 24));
  baseGeo.rotateZ(Math.PI / 2);
  const baseMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e0e06,
      metalness: 0.35,
      roughness: 0.58,
      transparent: true,
      opacity: 1,
    })
  );
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.set(0, -1.03, 0);
  baseMesh.scale.set(1, 0.55, 1.0);
  baseMesh.castShadow = true;
  group.add(baseMesh);

  // 3. Crimped Side Seam Ribs (slim edge highlights)
  const seamGeo = trackGeo(new THREE.BoxGeometry(0.035, 1.96, 0.08));
  const seamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b2b16,
      metalness: 0.72,
      roughness: 0.32,
      transparent: true,
      opacity: 1,
    })
  );
  const leftSeam = new THREE.Mesh(seamGeo, seamMat);
  leftSeam.position.set(-0.885, -0.02, 0);
  leftSeam.rotation.z = -0.018;
  const rightSeam = new THREE.Mesh(seamGeo, seamMat);
  rightSeam.position.set(0.885, -0.02, 0);
  rightSeam.rotation.z = 0.018;
  group.add(leftSeam, rightSeam);

  // 4. Top Heat-Sealed Header Strip (fits neatly within shoulder contour)
  const headerGeo = trackGeo(new THREE.BoxGeometry(1.48, 0.16, 0.16));
  const headerMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x1a0c05,
      metalness: 0.42,
      roughness: 0.42,
      clearcoat: 0.3,
      transparent: true,
      opacity: 1,
    })
  );
  const headerMesh = new THREE.Mesh(headerGeo, headerMat);
  headerMesh.position.set(0, 1.21, 0);
  headerMesh.castShadow = true;
  group.add(headerMesh);

  // 5. Brushed Gold Zip-Lock Closure Bar (distinct metallic band proud of front/back)
  const zipGeo = trackGeo(new THREE.CapsuleGeometry(0.042, 1.48, 6, 16));
  zipGeo.rotateZ(Math.PI / 2);
  const goldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      metalness: 0.92,
      roughness: 0.22,
      anisotropy: 0.75,
      clearcoat: 0.8,
      clearcoatRoughness: 0.15,
      transparent: true,
      opacity: 1,
    })
  );
  const zipFront = new THREE.Mesh(zipGeo, goldMat);
  zipFront.position.set(0, 1.03, 0.21);
  const zipBack = new THREE.Mesh(zipGeo, goldMat);
  zipBack.position.set(0, 1.03, -0.21);
  group.add(zipFront, zipBack);

  // 6. Front Printed Label (sticker.png) + Back Gold Medallion
  const frontLabelGeo = trackGeo(new THREE.PlaneGeometry(1.26, 1.26));
  const frontLabelMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      map: stickerTexture,
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.04,
      transparent: true,
      opacity: 1,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const frontLabelMesh = new THREE.Mesh(frontLabelGeo, frontLabelMaterial);
  frontLabelMesh.position.set(0, -0.1, 0.258);
  group.add(frontLabelMesh);

  const backMedallionGeo = trackGeo(new THREE.RingGeometry(0.26, 0.33, 32));
  const backMedallion = new THREE.Mesh(backMedallionGeo, goldMat);
  backMedallion.position.set(0, 0.06, -0.258);
  backMedallion.rotation.y = Math.PI;
  group.add(backMedallion);

  // 7. Two-Piece Degassing Aroma Valve
  const valveOuterGeo = trackGeo(new THREE.CylinderGeometry(0.072, 0.076, 0.032, 24));
  valveOuterGeo.rotateX(Math.PI / 2);
  const valveOuterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe8c874,
      metalness: 0.68,
      roughness: 0.35,
      transparent: true,
      opacity: 1,
    })
  );
  const valveOuter = new THREE.Mesh(valveOuterGeo, valveOuterMat);
  valveOuter.position.set(0, 0.74, 0.255);

  const valveCoreGeo = trackGeo(new THREE.CylinderGeometry(0.034, 0.034, 0.038, 16));
  valveCoreGeo.rotateX(Math.PI / 2);
  const valveCoreMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1a0b02,
      metalness: 0.15,
      roughness: 0.7,
      transparent: true,
      opacity: 1,
    })
  );
  const valveCore = new THREE.Mesh(valveCoreGeo, valveCoreMat);
  valveCore.position.set(0, 0.74, 0.258);

  group.add(valveOuter, valveCore);

  return {
    group,
    setOpacity: (opacity: number) => {
      const clamped = Math.max(0, Math.min(1, opacity));
      group.visible = clamped > 0.015;
      materials.forEach((m) => {
        m.opacity = clamped;
      });
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
