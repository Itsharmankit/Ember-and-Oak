import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { useMemo, useRef } from 'react'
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
function Beans({ index, side }) {
  const geo = useMemo(beanGeometry, [])
  const ring = useRef(), turn = useRef(0), meshes = useRef([]), p = useMemo(() => new THREE.Vector3(), [])
  const beans = useMemo(() => Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2
    return { pos: [Math.cos(a) * (2.2 + (i % 4) * 0.55), (i % 7) * 0.62 - 1.9, Math.sin(a) * 1.6 - 0.4], rot: [i, i * 2, i * 0.5], s: 0.09 + (i % 3) * 0.03, speed: 1 + (i % 3) * 0.4 }
  }), [])
  useFrame((_, dt) => {
    const t = performance.now() / 1000
    turn.current = THREE.MathUtils.damp(turn.current, index * 1.2, 2.5, dt)
    ring.current.rotation.y = turn.current + t * 0.12
    beans.forEach((b, i) => {
      const m = meshes.current[i]
      m.position.y = b.pos[1] + Math.sin(t * b.speed + i) * 0.15 // gentle bob
      m.rotation.set(b.rot[0] + t * 0.3 * b.speed, b.rot[1] + t * 0.2, b.rot[2])
      if (side) m.visible = (m.getWorldPosition(p).z > Z_GLASS) === (side === 'front')
    })
  })
  return (
    <group ref={ring} position={[0.4, 0, 0]}>
      {beans.map((b, i) => (
        <mesh key={i} ref={el => (meshes.current[i] = el)} geometry={geo} position={b.pos} rotation={b.rot} scale={b.s}>
          <meshPhysicalMaterial color="#6e4024" roughness={0.4} clearcoat={0.7} clearcoatRoughness={0.3} />
        </mesh>
      ))}
    </group>
  )
}

export default function CoffeeScene({ index, side }) {
  return (
    <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 8], fov: 32 }} gl={{ alpha: true, antialias: true }}>
      <ambientLight intensity={1.4} />
      <directionalLight position={[-3, 3, 5]} intensity={2} color="#fff1e0" />
      <spotLight position={[3, 6, 4]} angle={0.5} penumbra={1} intensity={60} color="#ffd9b0" />
      <Beans index={index} side={side} />
      {/* Studio lighting made in-scene, so no HDR file is downloaded. */}
      <Environment resolution={128}>
        <Lightformer form="rect" intensity={3} position={[0, 4, -4]} scale={[8, 2, 1]} />
        <Lightformer form="ring" intensity={4} position={[2, 2, 5]} scale={2} />
        <Lightformer form="rect" intensity={1.5} color="#ffb070" position={[5, 1, 0]} rotation-y={-Math.PI / 2} scale={[6, 1, 1]} />
      </Environment>
    </Canvas>
  )
}
