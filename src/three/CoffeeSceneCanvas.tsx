import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ASSETS, computeScrollChoreography } from '../utils/storeLogic';
import {
  createBrushedFoilTexture,
  createClearFilmSheenTexture,
  createCoffeeBeanGeometry,
  createContactShadowTexture,
  createGroundCoffeeTextures,
  createStickerAlphaMap,
} from './proceduralTextures';
import { createNouraCoffeePouch } from './pouchModel';

interface BeanDescriptor {
  baseX: number;
  baseY: number;
  baseZ: number;
  scale: number;
  speed: number;
  seed: number;
}

const BEAN_COUNT = 46;
const BEAN_COLORS = [0x3b2314, 0x4a2c18, 0x2c1710, 0x57331d];

// Pre-allocated scratch helpers outside render loop (zero GC)
const _dummy = new THREE.Object3D();
const _tempColor = new THREE.Color();

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface CoffeeSceneCanvasProps {
  dimmed?: boolean;
}

export default function CoffeeSceneCanvas({ dimmed = false }: CoffeeSceneCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const dimmedRef = useRef(dimmed);

  useEffect(() => {
    dimmedRef.current = dimmed;
  }, [dimmed]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x1a0b02, 0.042);

    const camera = new THREE.PerspectiveCamera(
      34,
      window.innerWidth / window.innerHeight,
      0.1,
      40
    );
    camera.position.set(0, 0.15, 6.4);

    // Mandatory studio environment map for metallic gold & brushed foil
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Lighting Rig (sculpted shading on brushed silver foil + warm coffee)
    const hemiLight = new THREE.HemisphereLight(0xd0dce8, 0x2f190c, 0.62);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4df, 1.55);
    keyLight.position.set(3.6, 4.4, 4.4);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 16;
    keyLight.shadow.camera.left = -3.5;
    keyLight.shadow.camera.right = 3.5;
    keyLight.shadow.camera.top = 3.5;
    keyLight.shadow.camera.bottom = -3.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xbfd3e8, 0.48);
    fillLight.position.set(-4.2, 1.4, 3.2);
    scene.add(fillLight);

    const rimLight = new THREE.SpotLight(0xd4af37, 2.5, 18, Math.PI / 4, 0.85, 1.2);
    rimLight.position.set(-3.4, 2.8, -3.4);
    scene.add(rimLight);

    // Procedural Textures & Sticker Artwork
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const brushedFoilMap = createBrushedFoilTexture();
    const { colorMap: groundCoffeeColorMap, bumpMap: groundCoffeeBumpMap } =
      createGroundCoffeeTextures();
    groundCoffeeColorMap.anisotropy = maxAniso;
    groundCoffeeBumpMap.anisotropy = maxAniso;
    const clearFilmSheenMap = createClearFilmSheenTexture();
    const stickerAlphaMap = createStickerAlphaMap();
    stickerAlphaMap.anisotropy = maxAniso;
    const contactShadowTex = createContactShadowTexture();

    const texLoader = new THREE.TextureLoader();
    const stickerTexture = texLoader.load(ASSETS.sticker, () => {
      if (reduceMotion) renderSingleFrame();
    });
    stickerTexture.colorSpace = THREE.SRGBColorSpace;
    stickerTexture.anisotropy = maxAniso;

    // Composite Silver Stand-Up Pouch Assembly with Clear Ground-Coffee Window
    const pouchAssembly = createNouraCoffeePouch({
      stickerTexture,
      stickerAlphaMap,
      brushedFoilMap,
      groundCoffeeColorMap,
      groundCoffeeBumpMap,
      clearFilmSheenMap,
    });
    const isMobileInit = window.innerWidth < 1024;
    pouchAssembly.group.position.set(isMobileInit ? 0 : -1.55, isMobileInit ? 1.02 : 0.05, 0);
    pouchAssembly.group.scale.setScalar(isMobileInit ? 0.54 : 0.98);
    scene.add(pouchAssembly.group);

    // Grounded Radial Contact Shadow Disc beneath the pouch
    const shadowGeo = new THREE.CircleGeometry(1.45, 32);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.position.set(pouchAssembly.group.position.x, -1.42, 0);
    scene.add(contactShadow);

    // Instanced Floating Roasted Coffee Beans
    const beanGeo = createCoffeeBeanGeometry();
    const beanMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.52,
      metalness: 0.06,
    });
    const instancedBeans = new THREE.InstancedMesh(beanGeo, beanMat, BEAN_COUNT);
    instancedBeans.frustumCulled = false;

    const beanDescriptors: BeanDescriptor[] = Array.from({ length: BEAN_COUNT }, (_, i) => {
      // Deterministic golden-angle spherical cluster around the pouch
      const goldenAngle = i * 2.3999632;
      const t = (i + 0.5) / BEAN_COUNT;
      const radius = 1.85 + (i % 5) * 0.42;
      const phi = Math.acos(1 - 2 * t);
      return {
        baseX: radius * Math.sin(phi) * Math.cos(goldenAngle),
        baseY: radius * Math.sin(phi) * Math.sin(goldenAngle) * 0.72,
        baseZ: radius * Math.cos(phi) * 0.65 - 0.85,
        scale: 0.82 + (i % 4) * 0.14,
        speed: 0.35 + (i % 6) * 0.08,
        seed: i * 1.13,
      };
    });

    for (let i = 0; i < BEAN_COUNT; i++) {
      _tempColor.setHex(BEAN_COLORS[i % BEAN_COLORS.length]);
      instancedBeans.setColorAt(i, _tempColor);
    }
    if (instancedBeans.instanceColor) {
      instancedBeans.instanceColor.needsUpdate = true;
    }
    scene.add(instancedBeans);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Track pointer & scroll state via refs (zero React re-renders)
    const pointer = { x: 0, y: 0 };
    const sectionMetrics = {
      heroTop: 0,
      experienceTop: window.innerHeight,
      storeTop: window.innerHeight * 2,
    };

    const measureSections = () => {
      const heroEl = document.getElementById('hero');
      const expEl = document.getElementById('experience');
      const storeEl = document.getElementById('store');
      sectionMetrics.heroTop = heroEl ? heroEl.offsetTop : 0;
      sectionMetrics.experienceTop = expEl ? expEl.offsetTop : window.innerHeight;
      sectionMetrics.storeTop = storeEl ? storeEl.offsetTop : window.innerHeight * 2;
    };
    measureSections();

    const onPointerMove = (e: PointerEvent) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const onResize = () => {
      measureSections();
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (reduceMotion) renderSingleFrame();
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => measureSections());
      resizeObserver.observe(document.body);
    }

    const onVisibilityChange = () => {
      if (!document.hidden) {
        lastTimeMs = performance.now();
        measureSections();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const startTimeMs = performance.now();
    let lastTimeMs = startTimeMs;
    let frameId = 0;
    let disposed = false;

    const updateScene = (delta: number, elapsed: number) => {
      const isMobile = window.innerWidth < 1024;
      // Refresh metrics when returning from checkout/receipt views
      const heroEl = document.getElementById('hero');
      const expEl = document.getElementById('experience');
      if (heroEl && expEl && !dimmedRef.current) {
        sectionMetrics.heroTop = heroEl.offsetTop;
        sectionMetrics.experienceTop = expEl.offsetTop;
        const storeEl = document.getElementById('store');
        if (storeEl) sectionMetrics.storeTop = storeEl.offsetTop;
      }

      const choreography = computeScrollChoreography(
        window.scrollY,
        sectionMetrics.heroTop,
        sectionMetrics.experienceTop,
        sectionMetrics.storeTop,
        isMobile
      );

      // Gentle continuous turntable rotation + cursor parallax
      if (!reduceMotion) {
        pouchAssembly.group.rotation.y += delta * 0.22;
      } else {
        pouchAssembly.group.rotation.y = 0.25;
      }

      const targetTiltX = reduceMotion ? 0 : pointer.y * 0.1;
      const targetTiltZ = reduceMotion ? 0 : -pointer.x * 0.08;
      pouchAssembly.group.rotation.x = THREE.MathUtils.damp(
        pouchAssembly.group.rotation.x,
        targetTiltX,
        4,
        delta
      );
      pouchAssembly.group.rotation.z = THREE.MathUtils.damp(
        pouchAssembly.group.rotation.z,
        targetTiltZ,
        4,
        delta
      );

      const nextScale = THREE.MathUtils.damp(
        pouchAssembly.group.scale.x,
        choreography.pouchScale,
        4,
        delta
      );
      pouchAssembly.group.scale.setScalar(nextScale);
      pouchAssembly.group.position.x = THREE.MathUtils.damp(
        pouchAssembly.group.position.x,
        choreography.pouchOffsetX,
        4,
        delta
      );
      pouchAssembly.group.position.y = THREE.MathUtils.damp(
        pouchAssembly.group.position.y,
        choreography.pouchOffsetY,
        4,
        delta
      );
      pouchAssembly.setOpacity(choreography.pouchOpacity);

      contactShadow.position.x = pouchAssembly.group.position.x;
      contactShadow.position.y = pouchAssembly.group.position.y - 1.38 * nextScale;
      contactShadow.scale.setScalar(nextScale);
      shadowMat.opacity = 0.52 * choreography.pouchOpacity;

      // Update instanced coffee beans around the pouch center
      const clusterCenterX = isMobile ? 0 : -1.55;
      for (let i = 0; i < BEAN_COUNT; i++) {
        const b = beanDescriptors[i];
        const t = reduceMotion ? b.seed : elapsed * b.speed + b.seed;
        _dummy.position.set(
          clusterCenterX + b.baseX * choreography.beanSpread + Math.sin(t) * 0.1,
          b.baseY * choreography.beanSpread + Math.cos(t * 0.85) * 0.1,
          b.baseZ * choreography.beanSpread + Math.sin(t * 0.65) * 0.08
        );
        _dummy.rotation.set(t * 0.55, t * 0.38, b.seed);
        _dummy.scale.setScalar(b.scale * (isMobile ? 0.82 : 1));
        _dummy.updateMatrix();
        instancedBeans.setMatrixAt(i, _dummy.matrix);
      }
      instancedBeans.instanceMatrix.needsUpdate = true;
    };

    const renderSingleFrame = () => {
      if (disposed) return;
      updateScene(0.016, 0);
      renderer.render(scene, camera);
    };

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      if (document.hidden) {
        frameId = window.setTimeout(tick, 200);
        return;
      }
      const now = performance.now();
      const delta = Math.min((now - lastTimeMs) / 1000, 0.08);
      const elapsed = (now - startTimeMs) / 1000;
      lastTimeMs = now;

      updateScene(delta, elapsed);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (reduceMotion) {
      renderSingleFrame();
      window.addEventListener('scroll', renderSingleFrame, { passive: true });
    } else {
      tick();
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      resizeObserver?.disconnect();
      if (reduceMotion) {
        window.removeEventListener('scroll', renderSingleFrame);
      }
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      pouchAssembly.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      beanGeo.dispose();
      beanMat.dispose();
      brushedFoilMap.dispose();
      groundCoffeeColorMap.dispose();
      groundCoffeeBumpMap.dispose();
      clearFilmSheenMap.dispose();
      stickerAlphaMap.dispose();
      contactShadowTex.dispose();
      stickerTexture.dispose();
      envTarget.dispose();
      renderer.dispose();

      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        className={`pointer-events-none fixed inset-0 z-0 flex items-center justify-center transition-opacity duration-300 ${
          dimmed ? 'opacity-5' : 'opacity-25'
        }`}
        aria-hidden="true"
      >
        <img
          src={ASSETS.sticker}
          alt=""
          className="h-72 w-72 rounded-3xl object-contain"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="three-scene-container"
      className={`pointer-events-none fixed inset-0 z-0 transition-opacity duration-300 ${
        dimmed ? 'opacity-15' : 'opacity-100'
      }`}
      aria-hidden="true"
    />
  );
}
