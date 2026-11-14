// Plain mutable object, deliberately NOT React state.
// GSAP's ScrollTrigger writes to it on every scroll tick, and the R3F
// scene reads it inside useFrame (which already runs every animation
// frame). Routing this through useState/Context would force a React
// re-render per scroll pixel for no benefit — this keeps the two
// animation systems (GSAP + three.js) talking without that cost.
export const scrollState = {
  // 0 -> 1 as the Hero section scrolls into the Experience section
  heroToExperience: 0,
  // 0 -> 1 as the Experience section scrolls into the Store section
  experienceToStore: 0,
}
