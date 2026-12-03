import { EXERCISE_BY_ID } from '../data/exercises'
import { useStore } from '../store'

const METAL = '#8b929c'
const PAD = '#3b3f46'

function Box({ size, at, color = PAD }: { size: [number, number, number]; at: [number, number, number]; color?: string }) {
  return (
    <mesh position={at} raycast={() => null}>
      <boxGeometry args={size} />
      <meshStandardMaterial color={color} roughness={0.8} />
    </mesh>
  )
}

function Bar({ from, to, r = 0.016 }: { from: [number, number, number]; to: [number, number, number]; r?: number }) {
  const len = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2])
  const mid: [number, number, number] = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2]
  // cylinders stand along y; turn them to lie along x or z
  const d = [Math.abs(to[0] - from[0]), Math.abs(to[1] - from[1]), Math.abs(to[2] - from[2])]
  const axis = d.indexOf(Math.max(...d))
  const rotation: [number, number, number] = axis === 0 ? [0, 0, Math.PI / 2] : axis === 2 ? [Math.PI / 2, 0, 0] : [0, 0, 0]
  return (
    <mesh position={mid} rotation={rotation} raycast={() => null}>
      <cylinderGeometry args={[r, r, len, 16]} />
      <meshStandardMaterial color={METAL} metalness={0.6} roughness={0.35} />
    </mesh>
  )
}

/** Floor and simple gym equipment for the exercise being shown, so seated / lying / hanging positions read clearly. */
export function ExerciseProps() {
  const ex = useStore((s) => (s.mode === 'exercise' && s.exercise ? EXERCISE_BY_ID.get(s.exercise.id) : undefined))
  if (!ex) return null
  const props = ex.props ?? []
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} raycast={() => null}>
        <circleGeometry args={[0.95, 48]} />
        <meshStandardMaterial color="#cfc8bd" transparent opacity={0.35} depthWrite={false} />
      </mesh>
      {props.includes('seat') && (
        <>
          <Box size={[0.42, 0.37, 0.4]} at={[0, 0.185, 0.03]} />
          {ex.view !== 'back' && <Box size={[0.42, 0.6, 0.06]} at={[0, 0.67, -0.2]} />}
        </>
      )}
      {props.includes('bench') && (
        <>
          <Box size={[0.3, 0.06, 1.1]} at={[0, 0.35, -0.1]} />
          <Box size={[0.08, 0.32, 0.08]} at={[0, 0.16, 0.35]} color={METAL} />
          <Box size={[0.08, 0.32, 0.08]} at={[0, 0.16, -0.55]} color={METAL} />
        </>
      )}
      {props.includes('bar') && (
        <>
          <Bar from={[-0.7, 2.03, 0.02]} to={[0.7, 2.03, 0.02]} r={0.015} />
          <Bar from={[-0.7, 0, 0.02]} to={[-0.7, 2.06, 0.02]} r={0.03} />
          <Bar from={[0.7, 0, 0.02]} to={[0.7, 2.06, 0.02]} r={0.03} />
        </>
      )}
      {props.includes('dipbars') && (
        <>
          {[-1, 1].map((s) => (
            <group key={s}>
              <Bar from={[s * 0.27, 1.14, -0.35]} to={[s * 0.27, 1.14, 0.4]} r={0.02} />
              <Bar from={[s * 0.27, 0, -0.3]} to={[s * 0.27, 1.14, -0.3]} r={0.025} />
              <Bar from={[s * 0.27, 0, 0.35]} to={[s * 0.27, 1.14, 0.35]} r={0.025} />
            </group>
          ))}
        </>
      )}
    </group>
  )
}
