import { Canvas } from '@react-three/fiber'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Experience from './components/Experience'
import Store from './components/Store'
import Footer from './components/Footer'
import Scene from './three/Scene'
import { useScrollAnimations } from './hooks/useScrollAnimations'

export default function App() {
  useScrollAnimations()

  return (
    <div className="relative bg-espresso-fade">
      {/* 3D layer: fixed behind everything, never intercepts scroll/clicks */}
      <Canvas
        className="pointer-events-none fixed inset-0 -z-10"
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 0, 6], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Scene />
      </Canvas>

      <Navbar />

      <main className="relative z-10">
        <Hero />
        <Experience />
        <Store />
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  )
}
