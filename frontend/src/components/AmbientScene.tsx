import { Canvas, useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import { useEffect, useRef } from 'react'
import type { Group } from 'three'
import { useReducedMotion } from '../hooks/useReducedMotion'

function Orb({ reducedMotion }: { reducedMotion: boolean }) {
  const group = useRef<Group>(null)
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onMove = (event: PointerEvent) => { pointer.current = { x: event.clientX / window.innerWidth - 0.5, y: event.clientY / window.innerHeight - 0.5 } }
    if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [reducedMotion])

  useFrame(({ clock }) => {
    if (!group.current || reducedMotion) return
    group.current.rotation.y = clock.elapsedTime * 0.12 + pointer.current.x * 0.28
    group.current.rotation.x = pointer.current.y * 0.18
  })

  return <group ref={group} rotation={[0.2, 0, -0.25]}>
    <Float speed={reducedMotion ? 0 : 1.2} rotationIntensity={reducedMotion ? 0 : 0.16} floatIntensity={reducedMotion ? 0 : 0.35}>
      <mesh>
        <icosahedronGeometry args={[1.22, 2]} />
        <meshStandardMaterial color="#5eead4" emissive="#0f766e" emissiveIntensity={0.42} roughness={0.25} metalness={0.7} wireframe />
      </mesh>
      <mesh scale={0.82}>
        <icosahedronGeometry args={[1.22, 2]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.5} />
      </mesh>
    </Float>
  </group>
}

export function AmbientScene() {
  const reducedMotion = useReducedMotion()
  return <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-56 w-56 opacity-75 sm:h-72 sm:w-72">
    <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 4.5], fov: 42 }} gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}>
      <ambientLight intensity={0.8} />
      <pointLight position={[3, 2, 3]} intensity={16} color="#67e8f9" />
      <Orb reducedMotion={reducedMotion} />
      {!reducedMotion && <Sparkles count={18} scale={3.8} size={1.2} speed={0.15} color="#a5f3fc" />}
    </Canvas>
  </div>
}
