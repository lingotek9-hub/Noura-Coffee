/**
 * Cinematic three-point-ish lighting tuned for a dark, luxurious foil
 * coffee pouch: a warm key spotlight, a gold rim light from behind to
 * separate the pouch from the espresso background, and a dim cool fill
 * so shadows don't go fully flat/black.
 */
export default function Lighting() {
  return (
    <>
      <ambientLight intensity={0.28} color="#2b160a" />

      {/* Key light: warm, bright, casts the main shadow */}
      <spotLight
        position={[3.2, 4.5, 4]}
        angle={0.35}
        penumbra={0.65}
        intensity={3.2}
        color="#fff3da"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0003}
      />

      {/* Rim light: gold, from behind/above, traces the pouch silhouette */}
      <spotLight
        position={[-3.5, 3, -4]}
        angle={0.5}
        penumbra={0.9}
        intensity={2.4}
        color="#d4af37"
      />

      {/* Fill: dim, cool, keeps shadow side from crushing to pure black */}
      <pointLight position={[-2, -1.5, 2.5]} intensity={0.4} color="#8aa0b3" />
    </>
  )
}
