import type { CSSProperties } from 'react'

interface HeartIconProps {
  size?: number | string
  fill?: string
  style?: CSSProperties
}

export const HEART_SVG_PATH =
  'M16 28.4C15.5 28.4 15 28.2 14.6 27.9C7.4 22.1 2.8 17.1 2.8 11.1C2.8 6.8 6.2 3.4 10.4 3.4C12.8 3.4 15 4.6 16 6.4C17 4.6 19.2 3.4 21.6 3.4C25.8 3.4 29.2 6.8 29.2 11.1C29.2 17.1 24.6 22.1 17.4 27.9C17 28.2 16.5 28.4 16 28.4Z'

/**
 * Reusable smooth rounded SVG heart icon.
 */
export function HeartIcon({ size = '100%', fill = 'currentColor', style }: HeartIconProps) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} fill={fill} style={style}>
      <path d={HEART_SVG_PATH} />
    </svg>
  )
}
