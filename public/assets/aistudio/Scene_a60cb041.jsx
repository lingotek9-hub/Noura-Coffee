import { Suspense } from 'react'
import { Environment, ContactShadows } from '@react-three/drei'
import Lighting from './Lighting'
import CoffeePouch from './CoffeePouch'
import FloatingBeans from './FloatingBeans'

export default function Scene() {
  return (
    <Suspense fallback={null}>
      <Lighting />

      {/* Soft studio reflections on the foil pouch material */}
      <Environment preset="city" background={false} />

      <CoffeePouch />
      <FloatingBeans count={46} />

      <ContactShadows
        position={[0, -1.35, 0]}
        opacity={0.55}
        scale={9}
        blur={2.6}
        far={2.2}
        color="#0a0402"
      />
    </Suspense>
  )
}
