import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { useMemo, useRef } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import * as THREE from 'three'

// A coffee bean: squashed sphere with a wavy crease pressed into its flat side.
function beanGeometry() {
  const g = new THREE.SphereGeometry(1, 48, 32)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const crease = z > 0 ? Math.exp(-((x - 0.08 * Math.sin(y * 3)) ** 2) / 0.006) * 0.28 * (1 - y * y) : 0
    p.setXYZ(i, x * 0.66, y, (z - crease) * 0.5)
  }
  g.computeVertexNormals()
  return g
}

// Beans orbit the photo glass non-stop; each drink change gives the ring an extra push.
// The hero draws this scene twice (behind and in front of the glass): `side` keeps only the beans on that side,
// so a bean passes in front of the cup, then goes back behind it. Motion uses page time so both copies match.
const Z_GLASS = 0.4
function Beans({ index, side, still }) {
  const geo = useMemo(beanGeometry, [])
  const ring = useRef(), turn = useRef(0), meshes = useRef([]), p = useMemo(() => new THREE.Vector3(), [])
  const beans = useMemo(() => Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2, r = 0.95 + (i % 3) * 0.2
    return { pos: [Math.cos(a) * r, ((i * 3) % 10) * 0.36 - 1.6, Math.sin(a) * r], rot: [i, i * 2, i * 0.5], s: 0.1 + (i % 3) * 0.025, speed: 1 + (i % 3) * 0.4 }
  }), [])
  // Keep the ring inside the space around the cup, so no bean reaches the text. Under 960px the page stacks and the cup sits lower.
  const size = useThree(s => s.size), viewport = useThree(s => s.viewport)
  const wide = size.width > 960, unit = size.height / viewport.height // pixels per scene unit
  const room = wide ? (Math.min(size.width, 1440) - 128) * 0.155 : Math.min(size.width * 0.4, 200)
  const scale = Math.min(1, room / (1.35 * unit))
  useFrame(({ camera }, dt) => {
    const t = still ? 0 : performance.now() / 1000
    turn.current = THREE.MathUtils.damp(turn.current, index * 1.2, 2.5, dt)
    ring.current.rotation.y = turn.current + t * 0.12
    const bar = scrollY + (wide ? 80 : 72) // bottom edge of the head bar (--nav), in canvas pixels
    beans.forEach((b, i) => {
      const m = meshes.current[i]
      m.position.y = b.pos[1] * (wide ? 1 : 0.6) + Math.sin(t * b.speed + i) * 0.15 // gentle bob
      m.rotation.set(b.rot[0] + t * 0.3 * b.speed, b.rot[1] + t * 0.2, b.rot[2])
      if (!side) return
      // The front copy is painted over the head bar, so a bean touching the bar always belongs to it and is never cut off.
      const inFront = m.getWorldPosition(p).z > Z_GLASS
      const top = (1 - p.project(camera).y) / 2 * size.height - b.s * scale * unit * 1.3
      m.visible = (inFront || top < bar) === (side === 'front')
    })
  })
  return (
    <group ref={ring} position={wide ? [0, 0, 0] : [0, -0.5, 0]} scale={scale}>
      {beans.map((b, i) => (
        <mesh key={i} ref={el => (meshes.current[i] = el)} geometry={geo} position={b.pos} rotation={b.rot} scale={b.s}>
          <meshPhysicalMaterial color="#7c4626" roughness={0.4} clearcoat={0.7} clearcoatRoughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

export default function CoffeeScene({ index, side }) {
  const box = useRef(null)
  const seen = useInView(box)
  const still = useReducedMotion()
  return (
    // Draws only while on screen; one still frame under reduced motion.
    <div ref={box} style={{ height: '100%' }}>
    <Canvas frameloop={still ? 'demand' : seen ? 'always' : 'never'} dpr={[1, 1.5]} style={{ pointerEvents: 'none' }} camera={{ position: [0, 0, 8], fov: 32 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.4} />
      <directionalLight position={[-3, 3, 5]} intensity={2} color="#fff1e0" />
      <spotLight position={[3, 6, 4]} angle={0.5} penumbra={1} intensity={60} color="#ffd9b0" />
      <Beans index={index} side={side} still={still} />
      {/* Studio lighting made in-scene, so no HDR file is downloaded. */}
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} position={[0, 4, -4]} scale={[8, 2, 1]} />
        <Lightformer form="ring" intensity={4} position={[2, 2, 5]} scale={2} />
        <Lightformer form="rect" intensity={1.5} color="#ffb070" position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[6, 1, 1]} />
      </Environment>
    </Canvas>
    </div>
  )
}
