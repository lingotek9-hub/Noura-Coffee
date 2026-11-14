import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Instances, Instance } from '@react-three/drei'
import * as THREE from 'three'
import { scrollState } from '../store/scrollState'

const BEAN_COLORS = ['#3b2314', '#4a2c18', '#2c1710', '#55311c']

function Bean({ basePosition, baseScale, speed, seed }) {
  const ref = useRef()

  useFrame((state, delta) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime * speed + seed

    // Scroll into the Experience section gently "explodes" the bean
    // cluster outward, echoing the headline about beans becoming coffee.
    const spread = THREE.MathUtils.lerp(1, 2.6, scrollState.heroToExperience)

    ref.current.position.set(
      basePosition[0] * spread + Math.sin(t) * 0.12,
      basePosition[1] * spread + Math.cos(t * 0.8) * 0.12,
      basePosition[2] * spread + Math.sin(t * 0.6) * 0.1
    )
    ref.current.rotation.x += delta * speed * 0.6
    ref.current.rotation.y += delta * speed * 0.4
  })

  const color = BEAN_COLORS[Math.floor(seed * 97) % BEAN_COLORS.length]

  return <Instance ref={ref} scale={baseScale} color={color} />
}

export default function FloatingBeans({ count = 46 }) {
  const beans = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const radius = 1.6 + Math.random() * 2.2
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(THREE.MathUtils.randFloatSpread(2))
        return {
          key: i,
          basePosition: [
            radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.sin(phi) * Math.sin(theta) * 0.6,
            radius * Math.cos(phi) * 0.7 - 1,
          ],
          baseScale: 0.6 + Math.random() * 0.7,
          speed: 0.3 + Math.random() * 0.5,
          seed: Math.random() * 10,
        }
      }),
    [count]
  )

  return (
    <Instances limit={count} castShadow>
      {/* A capsule, flattened and warm-brown, reads as an abstracted
          coffee bean at this scale without the cost of custom geometry. */}
      <capsuleGeometry args={[0.045, 0.09, 4, 8]} />
      <meshStandardMaterial roughness={0.55} metalness={0.05} />
      {beans.map((b) => (
        <Bean key={b.key} {...b} />
      ))}
    </Instances>
  )
}
