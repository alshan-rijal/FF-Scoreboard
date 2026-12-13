const GOLD = '#ffc53d'
const LIGHT = '#ffe6a8'
const ORANGE = '#ff6a1a'
const WHITE = '#fff5ea'
const GREY = '#a9a3c2'
const MAROON = '#7c1a21'

/* Fixed positions, so every broadcast frame is identical. */
const CONFETTI = [
  [8, 62, 10, 5, 18, GOLD], [36, 26, 8, 4, -32, GREY], [70, 12, 9, 4, 44, ORANGE],
  [110, 8, 7, 4, -18, WHITE], [160, 6, 9, 4, 30, GOLD], [206, 14, 8, 4, -40, ORANGE],
  [248, 30, 10, 5, 22, GREY], [284, 58, 8, 4, -14, GOLD], [300, 96, 9, 4, 38, ORANGE],
  [292, 146, 8, 4, -26, WHITE], [302, 196, 10, 5, 16, GOLD], [286, 244, 8, 4, -36, GREY],
  [256, 286, 9, 4, 28, ORANGE], [214, 316, 8, 4, -20, GOLD], [164, 330, 9, 4, 40, WHITE],
  [114, 318, 8, 4, -30, GREY], [72, 288, 9, 4, 24, ORANGE], [34, 250, 8, 4, -16, GOLD],
  [14, 200, 9, 4, 34, WHITE], [6, 148, 8, 4, -24, GREY], [16, 104, 9, 4, 20, ORANGE],
  [52, 78, 7, 4, -38, GOLD],
]

/** Flat 2D trophy with a fixed confetti field. Drawn, not an image, so it scales. */
export default function Trophy() {
  return (
    <svg viewBox="0 0 320 350" role="img" aria-label="Championship trophy">
      {CONFETTI.map(([x, y, w, h, r, c]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx="1" fill={c}
          transform={`rotate(${r} ${x + w / 2} ${y + h / 2})`} />
      ))}

      {/* Handles sit behind the bowl */}
      <path d="M58 74C26 82 18 112 38 128c14 12 30 5 34-10" stroke={GOLD} strokeWidth="14" fill="none" strokeLinecap="round" />
      <path d="M262 74c32 8 40 38 20 54-14 12-30 5-34-10" stroke={GOLD} strokeWidth="14" fill="none" strokeLinecap="round" />

      {/* Bowl */}
      <path d="M56 54H264c-6 66-36 122-104 158-68-36-98-92-104-158Z" fill={GOLD} />
      <path d="M88 60H120c-6 58-20 106-46 134-4-44 0-94 14-134Z" fill={LIGHT} fillOpacity=".45" />
      <path d="M232 60h-30c6 58 20 106 46 134 4-44 0-94-16-134Z" fill={ORANGE} fillOpacity=".55" />

      {/* Marque and chevron */}
      <path d="M160 74l20 24 30 6-22 24 4 30-32-14-32 14 4-30-22-24 30-6Z" fill={MAROON} />
      <path d="M134 112h12l14 28 14-28h12l-26 54Z" fill={ORANGE} />

      {/* Stem and plates */}
      <path d="M142 202h36l6 48h-48Z" fill={GOLD} />
      <path d="M162 202h16l6 48h-20Z" fill={ORANGE} fillOpacity=".5" />
      <path d="M126 250h68l10 24h-88Z" fill={GOLD} />
      <path d="M108 274h104l12 24H96Z" fill={ORANGE} />
      <path d="M88 298h144l16 28H72Z" fill={GOLD} />
      <path d="M72 326h176l4 10H68Z" fill={MAROON} />

      {/* Top rim */}
      <rect x="48" y="26" width="224" height="28" fill={GOLD} />
      <rect x="48" y="26" width="224" height="10" fill={LIGHT} />
    </svg>
  )
}
