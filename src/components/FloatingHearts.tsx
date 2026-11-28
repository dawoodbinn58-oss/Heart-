import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { HeartIcon } from './HeartIcon'

interface FloatingHeartsProps {
  intensity?: 'gentle' | 'celebration'
}

interface HeartSpec {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  sway: number
  rotate: number
  opacity: number
  color: string
}

const HEART_PALETTE = [
  '#ff6fa8',
  '#ff94c2',
  '#d498ff',
  '#ff5a96',
  '#f8b8e2',
  '#c785ff',
]

function createHearts(count: number, seedOffset: number): HeartSpec[] {
  return Array.from({ length: count }, (_, idx) => {
    const i = idx + seedOffset
    // Deterministic pseudo-random distribution so re-renders stay silky smooth
    const r1 = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1
    const r2 = ((Math.sin(i * 78.233) * 24634.6345) % 1 + 1) % 1
    const r3 = ((Math.sin(i * 45.164) * 19532.1234) % 1 + 1) % 1
    const r4 = ((Math.sin(i * 93.719) * 31415.9265) % 1 + 1) % 1

    return {
      id: i,
      left: 3 + r1 * 94,
      size: 16 + r2 * 26,
      duration: 7 + r3 * 7,
      delay: r4 * 7,
      sway: (r2 - 0.5) * 84,
      rotate: (r3 - 0.5) * 44,
      opacity: 0.28 + r4 * 0.45,
      color: HEART_PALETTE[idx % HEART_PALETTE.length],
    }
  })
}

/**
 * Floating SVG hearts drifting smoothly across the background.
 */
export function FloatingHearts({ intensity = 'gentle' }: FloatingHeartsProps) {
  const hearts = useMemo(
    () =>
      createHearts(
        intensity === 'celebration' ? 32 : 18,
        intensity === 'celebration' ? 100 : 1,
      ),
    [intensity],
  )

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        zIndex: intensity === 'celebration' ? 32 : 2,
      }}
    >
      {hearts.map((h) => (
        <motion.div
          key={h.id}
          initial={{
            y: '112vh',
            x: 0,
            opacity: 0,
            scale: 0.65,
            rotate: h.rotate * 0.5,
          }}
          animate={{
            y: '-18vh',
            x: [0, h.sway, -h.sway * 0.65, h.sway * 0.4],
            opacity: [0, h.opacity, h.opacity, 0],
            scale: [0.65, 1, 1.05, 0.85],
            rotate: [h.rotate * 0.5, -h.rotate, h.rotate],
          }}
          transition={{
            duration: intensity === 'celebration' ? h.duration * 0.72 : h.duration,
            delay: intensity === 'celebration' ? (h.delay % 3.2) : h.delay,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{
            position: 'absolute',
            left: `${h.left}%`,
            bottom: 0,
            width: h.size,
            height: h.size,
            filter: `drop-shadow(0 0 12px ${h.color}88)`,
          }}
        >
          <HeartIcon fill={h.color} />
        </motion.div>
      ))}
    </div>
  )
}
