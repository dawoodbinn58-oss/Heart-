import { useCallback, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FloatingHearts } from './FloatingHearts'
import { HEART_SVG_PATH, HeartIcon } from './HeartIcon'

interface BurstSpark {
  id: number
  x: number
  y: number
}

interface RadialHeart {
  id: number
  angle: number
  distance: number
  size: number
  delay: number
  color: string
}

interface ConfettiPiece {
  id: number
  left: number
  delay: number
  duration: number
  drift: number
  rotation: number
  color: string
  shape: 'petal' | 'circle'
}

const BURST_COLORS = ['#ff5f9e', '#ff99c8', '#d28eff', '#ffd1e6', '#ff4789']

/**
 * Full-screen romantic celebration view shown after clicking YES.
 */
export function CelebrationOverlay() {
  const [tapBursts, setTapBursts] = useState<BurstSpark[]>([])

  const radialHearts = useMemo<RadialHeart[]>(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        id: i,
        angle: (i / 26) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.06),
        distance: 130 + ((i * 37) % 190),
        size: 18 + ((i * 13) % 22),
        delay: (i % 5) * 0.04,
        color: BURST_COLORS[i % BURST_COLORS.length],
      })),
    [],
  )

  const confetti = useMemo<ConfettiPiece[]>(
    () =>
      Array.from({ length: 76 }, (_, i) => ({
        id: i,
        left: (i * 47.31) % 100,
        delay: (i % 19) * 0.045,
        duration: 2.8 + ((i * 17) % 18) / 10,
        drift: ((i * 31) % 180) - 90,
        rotation: (i % 2 === 0 ? 1 : -1) * (240 + (i % 5) * 100),
        color: BURST_COLORS[i % BURST_COLORS.length],
        shape: i % 3 === 0 ? 'circle' : 'petal',
      })),
    [],
  )

  const handleTapSparkle = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const id = Date.now() + Math.random()
    setTapBursts((prev) => [...prev.slice(-14), { id, x: e.clientX, y: e.clientY }])
  }, [])

  return (
    <motion.section
      className="celebration-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.65, ease: 'easeOut' }}
      onClick={handleTapSparkle}
      aria-live="polite"
    >
      <FloatingHearts intensity="celebration" />

      <div className="confetti-layer" aria-hidden="true">
        {confetti.map((piece) => (
          <motion.span
            key={piece.id}
            className={`confetti-piece confetti-piece--${piece.shape}`}
            initial={{ x: 0, y: '-12vh', rotate: 0, opacity: 0 }}
            animate={{
              x: [0, piece.drift, piece.drift * -0.35],
              y: '112vh',
              rotate: piece.rotation,
              opacity: [0, 1, 1, 0],
            }}
            transition={{
              duration: piece.duration,
              delay: piece.delay,
              ease: 'linear',
            }}
            style={{
              left: `${piece.left}%`,
              backgroundColor: piece.color,
            }}
          />
        ))}
      </div>

      {/* Initial radial heart burst from screen center */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: '50%',
          left: '50%',
          pointerEvents: 'none',
          zIndex: 33,
        }}
      >
        {radialHearts.map((heart) => {
          const tx = Math.cos(heart.angle) * heart.distance
          const ty = Math.sin(heart.angle) * heart.distance
          return (
            <motion.div
              key={heart.id}
              initial={{ x: 0, y: 0, scale: 0, opacity: 1, rotate: 0 }}
              animate={{
                x: tx,
                y: ty,
                scale: [0, 1.3, 0.7],
                opacity: [1, 0.95, 0],
                rotate: (heart.id % 2 === 0 ? 1 : -1) * 45,
              }}
              transition={{
                duration: 1.5,
                delay: heart.delay,
                ease: [0.16, 1, 0.3, 1],
              }}
              style={{
                position: 'absolute',
                width: heart.size,
                height: heart.size,
                marginLeft: -heart.size / 2,
                marginTop: -heart.size / 2,
                filter: `drop-shadow(0 0 12px ${heart.color})`,
              }}
            >
              <HeartIcon fill={heart.color} />
            </motion.div>
          )
        })}
      </div>

      {/* Interactive click/tap heart bursts */}
      <AnimatePresence>
        {tapBursts.map((burst) => (
          <motion.div
            key={burst.id}
            aria-hidden="true"
            initial={{ x: burst.x - 18, y: burst.y - 18, scale: 0.4, opacity: 1 }}
            animate={{ y: burst.y - 110, scale: 1.45, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.95, ease: 'easeOut' }}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: 36,
              height: 36,
              pointerEvents: 'none',
              zIndex: 36,
              filter: 'drop-shadow(0 0 14px rgba(255, 110, 178, 0.85))',
            }}
          >
            <HeartIcon fill="#ff74b2" />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Centerpiece glowing heart + message */}
      <motion.div
        style={{ position: 'relative', zIndex: 35 }}
        initial={{ scale: 0.78, opacity: 0, y: 24 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.12, type: 'spring', bounce: 0.36 }}
      >
        <motion.div
          className="celebration-heart-badge"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          <svg
            viewBox="0 0 32 32"
            width="56%"
            height="56%"
            fill="url(#celebrationHeartGrad)"
            style={{ filter: 'drop-shadow(0 4px 18px rgba(255, 79, 147, 0.7))' }}
          >
            <defs>
              <linearGradient id="celebrationHeartGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff88be" />
                <stop offset="50%" stopColor="#ff4c93" />
                <stop offset="100%" stopColor="#d46cff" />
              </linearGradient>
            </defs>
            <path d={HEART_SVG_PATH} />
          </svg>
        </motion.div>

        <motion.h1
          className="celebration-title"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
        >
          Yayyy! I Knew You Would Say Yes! ❤️🥹
        </motion.h1>
      </motion.div>
    </motion.section>
  )
}
