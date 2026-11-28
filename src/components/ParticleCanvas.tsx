import { useEffect, useRef } from 'react'

interface Particle {
  x: number
  y: number
  radius: number
  vx: number
  vy: number
  alpha: number
  alphaSpeed: number
  hue: 'pink' | 'lavender' | 'pearl'
}

interface ParticleCanvasProps {
  boost?: boolean
}

const COLORS: Record<Particle['hue'], string> = {
  pink: '255, 152, 206',
  lavender: '216, 174, 255',
  pearl: '255, 240, 248',
}

/**
 * Full-screen 60fps stardust and soft bokeh particle canvas.
 */
export function ParticleCanvas({ boost = false }: ParticleCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const boostRef = useRef(boost)
  boostRef.current = boost

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let rafId = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const count = Math.min(72, Math.max(36, Math.floor((width * height) / 22000)))
    const hues: Particle['hue'][] = ['pink', 'lavender', 'pearl']

    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 1 + Math.random() * 2.6,
      vx: (Math.random() - 0.5) * 0.32,
      vy: -0.18 - Math.random() * 0.42,
      alpha: 0.2 + Math.random() * 0.7,
      alphaSpeed: (Math.random() > 0.5 ? 1 : -1) * (0.005 + Math.random() * 0.012),
      hue: hues[Math.floor(Math.random() * hues.length)],
    }))

    const tick = () => {
      ctx.clearRect(0, 0, width, height)
      const speedMul = boostRef.current ? 1.85 : 1

      for (const p of particles) {
        p.x += p.vx * speedMul
        p.y += p.vy * speedMul
        p.alpha += p.alphaSpeed

        if (p.alpha <= 0.15 || p.alpha >= 0.92) {
          p.alphaSpeed *= -1
          p.alpha = Math.max(0.15, Math.min(0.92, p.alpha))
        }

        if (p.y < -12) {
          p.y = height + 12
          p.x = Math.random() * width
        }
        if (p.x < -12) p.x = width + 12
        if (p.x > width + 12) p.x = -12

        const rgb = COLORS[p.hue]
        const glowRadius = p.radius * (boostRef.current ? 4.4 : 3.4)
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glowRadius)
        grad.addColorStop(0, `rgba(${rgb}, ${p.alpha})`)
        grad.addColorStop(0.45, `rgba(${rgb}, ${p.alpha * 0.4})`)
        grad.addColorStop(1, `rgba(${rgb}, 0)`)

        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(p.x, p.y, glowRadius, 0, Math.PI * 2)
        ctx.fill()
      }

      rafId = window.requestAnimationFrame(tick)
    }

    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 1,
      }}
    />
  )
}
