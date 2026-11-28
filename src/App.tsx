import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ParticleCanvas } from './components/ParticleCanvas'
import { FloatingHearts } from './components/FloatingHearts'
import { CelebrationOverlay } from './components/CelebrationOverlay'
import { HEART_SVG_PATH } from './components/HeartIcon'

interface Offset {
  x: number
  y: number
}

const HEADLINE_WORDS = ['Will', 'You', 'Be', 'Mine?']

/**
 * Single-page romantic Home experience with smooth reveals,
 * glowing buttons, evasive NO interaction, and full-screen celebration.
 */
export default function App() {
  const [accepted, setAccepted] = useState(false)
  const [noOffset, setNoOffset] = useState<Offset>({ x: 0, y: 0 })
  const [dodgeCount, setDodgeCount] = useState(0)

  const slotRef = useRef<HTMLDivElement | null>(null)
  const noBtnRef = useRef<HTMLButtonElement | null>(null)
  const yesBtnRef = useRef<HTMLButtonElement | null>(null)
  const lastDodgeAtRef = useRef(0)

  const dodgeFromCursor = useCallback((cursorX: number, cursorY: number) => {
    const slot = slotRef.current
    const noBtn = noBtnRef.current
    if (!slot || !noBtn) return

    const slotRect = slot.getBoundingClientRect()
    const btnRect = noBtn.getBoundingClientRect()
    const yesRect = yesBtnRef.current?.getBoundingClientRect()

    const padding = 26
    const minX = padding + btnRect.width / 2
    const maxX = Math.max(minX, window.innerWidth - padding - btnRect.width / 2)
    const minY = padding + btnRect.height / 2
    const maxY = Math.max(minY, window.innerHeight - padding - btnRect.height / 2)

    const originCenterX = slotRect.left + slotRect.width / 2
    const originCenterY = slotRect.top + slotRect.height / 2
    const currentCenterX = btnRect.left + btnRect.width / 2
    const currentCenterY = btnRect.top + btnRect.height / 2

    let bestCenterX = currentCenterX
    let bestCenterY = currentCenterY
    let bestScore = -Infinity

    const candidates = Array.from({ length: 64 }, () => ({
      x: minX + Math.random() * (maxX - minX),
      y: minY + Math.random() * (maxY - minY),
    }))
    candidates.push(
      { x: minX, y: minY },
      { x: maxX, y: minY },
      { x: minX, y: maxY },
      { x: maxX, y: maxY },
      { x: minX, y: (minY + maxY) / 2 },
      { x: maxX, y: (minY + maxY) / 2 },
      { x: (minX + maxX) / 2, y: minY },
      { x: (minX + maxX) / 2, y: maxY },
    )

    for (const { x: cx, y: cy } of candidates) {
      const overlapsYes = yesRect
        ? cx + btnRect.width / 2 + 14 > yesRect.left &&
          cx - btnRect.width / 2 - 14 < yesRect.right &&
          cy + btnRect.height / 2 + 14 > yesRect.top &&
          cy - btnRect.height / 2 - 14 < yesRect.bottom
        : false

      if (overlapsYes) continue

      // Avoid animating through YES, not just landing on top of it.
      if (yesRect) {
        let crossesYes = false
        for (let step = 1; step <= 16; step++) {
          const progress = step / 16
          const pathX = currentCenterX + (cx - currentCenterX) * progress
          const pathY = currentCenterY + (cy - currentCenterY) * progress
          if (
            pathX + btnRect.width / 2 + 10 > yesRect.left &&
            pathX - btnRect.width / 2 - 10 < yesRect.right &&
            pathY + btnRect.height / 2 + 10 > yesRect.top &&
            pathY - btnRect.height / 2 - 10 < yesRect.bottom
          ) {
            crossesYes = true
            break
          }
        }
        if (crossesYes) continue
      }

      const distCursor = Math.hypot(cx - cursorX, cy - cursorY)
      const distCurrent = Math.hypot(cx - currentCenterX, cy - currentCenterY)
      if (distCurrent < 90) continue

      const score = distCursor + Math.min(distCurrent, 260) * 0.3
      if (score > bestScore) {
        bestScore = score
        bestCenterX = cx
        bestCenterY = cy
      }
    }

    if (bestScore === -Infinity) return

    setNoOffset({
      x: bestCenterX - originCenterX,
      y: bestCenterY - originCenterY,
    })
    setDodgeCount((c) => c + 1)
  }, [])

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.pointerType !== 'mouse' || Date.now() < lastDodgeAtRef.current) return
      const button = noBtnRef.current
      if (!button) return

      const rect = button.getBoundingClientRect()
      const dx = Math.max(rect.left - event.clientX, 0, event.clientX - rect.right)
      const dy = Math.max(rect.top - event.clientY, 0, event.clientY - rect.bottom)
      if (Math.hypot(dx, dy) < 126) {
        lastDodgeAtRef.current = Date.now() + 360
        dodgeFromCursor(event.clientX, event.clientY)
      }
    },
    [dodgeFromCursor],
  )

  const dodgeFromPointer = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      if (event.pointerType === 'mouse' || event.pointerType === 'touch') {
        event.preventDefault()
        lastDodgeAtRef.current = Date.now() + 360
        dodgeFromCursor(event.clientX, event.clientY)
      }
    },
    [dodgeFromCursor],
  )

  // Keep the dodged NO button inside viewport bounds if the window resizes.
  useEffect(() => {
    const handleResize = () => setNoOffset({ x: 0, y: 0 })
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const yesScaleBoost = Math.min(1 + dodgeCount * 0.035, 1.18)

  return (
    <main className="romantic-scene" onPointerMove={handlePointerMove}>
      <div className="aurora-layer" aria-hidden="true">
        <div className="aurora-orb aurora-orb--pink" />
        <div className="aurora-orb aurora-orb--purple" />
        <div className="aurora-orb aurora-orb--blush" />
      </div>

      <ParticleCanvas boost={accepted} />
      {!accepted && <FloatingHearts intensity="gentle" />}

      <AnimatePresence mode="wait">
        {!accepted ? (
          <motion.section
            key="home-invitation"
            className="invitation-card"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92, filter: 'blur(8px)' }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="invitation-halo" aria-hidden="true" />
            <motion.div
              className="emblem-wrap"
              initial={{ scale: 0, rotate: -15 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 260, damping: 18 }}
            >
              <motion.svg
                viewBox="0 0 32 32"
                width="30"
                height="30"
                fill="url(#emblemGrad)"
                animate={{ scale: [1, 1.14, 1] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <defs>
                  <linearGradient id="emblemGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ff9bc8" />
                    <stop offset="100%" stopColor="#d484ff" />
                  </linearGradient>
                </defs>
                <path d={HEART_SVG_PATH} />
              </motion.svg>
            </motion.div>

            <p className="eyebrow">A LITTLE QUESTION, JUST FOR YOU</p>
            <h1 className="headline" aria-label="Will You Be Mine?">
              {HEADLINE_WORDS.map((word, index) => (
                <motion.span
                  key={word}
                  className="headline-word"
                  initial={{ opacity: 0, y: 22, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  transition={{
                    duration: 0.72,
                    delay: 0.25 + index * 0.15,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{ marginRight: index < HEADLINE_WORDS.length - 1 ? '0.22em' : 0 }}
                >
                  {word}
                </motion.span>
              ))}
              <span className="headline-heart" aria-hidden="true">❤️</span>
            </h1>
            <p className="invitation-note">You make my world a little more lovely.</p>

            <motion.div
              className="actions-row"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.85, ease: 'easeOut' }}
            >
              <motion.button
                ref={yesBtnRef}
                type="button"
                className="btn btn--yes"
                onClick={() => setAccepted(true)}
                animate={{ scale: yesScaleBoost }}
                whileHover={{ scale: yesScaleBoost * 1.07, y: -2 }}
                whileTap={{ scale: yesScaleBoost * 0.95 }}
                transition={{ type: 'spring', stiffness: 360, damping: 20 }}
              >
                <span aria-hidden="true">❤️</span>
                <span>YES</span>
              </motion.button>

              <div ref={slotRef} className="no-slot">
                <motion.button
                  ref={noBtnRef}
                  type="button"
                  className="btn btn--no"
                  animate={{
                    x: noOffset.x,
                    y: noOffset.y,
                    rotate: dodgeCount === 0 ? 0 : dodgeCount % 2 === 0 ? -4 : 4,
                  }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse') {
                      lastDodgeAtRef.current = Date.now() + 360
                      dodgeFromCursor(event.clientX, event.clientY)
                    }
                  }}
                  onPointerDown={dodgeFromPointer}
                  onClick={(event) => {
                    event.preventDefault()
                    const rect = noBtnRef.current?.getBoundingClientRect()
                    dodgeFromCursor(
                      event.clientX || rect?.left || 0,
                      event.clientY || rect?.top || 0,
                    )
                  }}
                >
                  <span aria-hidden="true">💔</span>
                  <span>NO</span>
                </motion.button>
              </div>
            </motion.div>
            <p className="tiny-note">Psst... there’s only one right answer 😉</p>
          </motion.section>
        ) : (
          <CelebrationOverlay key="celebration" />
        )}
      </AnimatePresence>
    </main>
  )
}
