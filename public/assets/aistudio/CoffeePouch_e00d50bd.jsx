import { useRef, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { scrollState } from '../store/scrollState'

/**
 * Procedural stand-up coffee pouch, built from primitive geometry so it
 * never depends on an external 3D model file.
 *
 * ── SWAPPING IN YOUR OWN ARTWORK ─────────────────────────────────────
 * 1. Drop your file into /public, e.g. /public/sticker.png
 * 2. Point `useTexture` at it below (already wired to '/sticker.png',
 *    which is Noura Coffee's actual label artwork).
 * 3. For a full foil wrap instead of a front label, load a second
 *    texture the same way (e.g. '/packaging.png') and set it as the
 *    `map` on the RoundedBox's meshPhysicalMaterial instead of the flat
 *    color below.
 * ──────────────────────────────────────────────────────────────────────
 */
export default function CoffeePouch() {
  const group = useRef()
  const pointer = useRef({ x: 0, y: 0 })

  const stickerMap = useTexture('/sticker.png')
  stickerMap.colorSpace = THREE.SRGBColorSpace
  stickerMap.anisotropy = 8

  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((state, delta) => {
    const g = group.current
    if (!g) return

    // Slow idle spin, the pouch's "resting" state
    g.rotation.y += delta * 0.18

    // Gentle parallax tilt toward the cursor
    const targetTiltX = pointer.current.y * 0.12
    const targetTiltZ = -pointer.current.x * 0.1
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, targetTiltX, 4, delta)
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, targetTiltZ, 4, delta)

    // Scroll-driven exit: shrinks and slides aside as the Experience
    // section takes over (see useScrollAnimations + scrollState).
    const p = scrollState.heroToExperience
    const targetScale = THREE.MathUtils.lerp(1, 0.6, p)
    const targetX = THREE.MathUtils.lerp(0, 1.7, p)
    const targetY = THREE.MathUtils.lerp(0, -0.2, p)
    const nextScale = THREE.MathUtils.damp(g.scale.x, targetScale, 3, delta)
    g.scale.setScalar(nextScale)
    g.position.x = THREE.MathUtils.damp(g.position.x, targetX, 3, delta)
    g.position.y = THREE.MathUtils.damp(g.position.y, targetY, 3, delta)
  })

  return (
    <group ref={group}>
      {/* Foil pouch body */}
      <RoundedBox args={[1.7, 2.3, 0.5]} radius={0.16} smoothness={6} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#140a04"
          metalness={0.65}
          roughness={0.32}
          clearcoat={1}
          clearcoatRoughness={0.15}
        />
      </RoundedBox>

      {/* Printed label — the swappable "sticker" texture, sits just proud of the front face */}
      <mesh position={[0, 0.02, 0.262]} castShadow>
        <planeGeometry args={[1.32, 1.32]} />
        <meshStandardMaterial map={stickerMap} roughness={0.5} metalness={0.05} transparent />
      </mesh>

      {/* Gold zip-lock seal bar */}
      <RoundedBox args={[1.78, 0.22, 0.54]} radius={0.08} smoothness={4} position={[0, 1.22, 0]} castShadow>
        <meshPhysicalMaterial color="#D4AF37" metalness={0.9} roughness={0.28} clearcoat={1} />
      </RoundedBox>

      {/* Degassing valve detail, the small authentic touch real coffee bags have */}
      <mesh position={[0, 0.78, 0.275]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 24]} />
        <meshStandardMaterial color="#efe3d2" metalness={0.3} roughness={0.5} />
      </mesh>
    </group>
  )
}
