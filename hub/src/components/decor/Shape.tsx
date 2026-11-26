import type { CSSProperties, ReactNode } from 'react'
import { pathOf } from '../../lib/shapes'

export type StandardShapeKind =
  | 'circle'
  | 'half'
  | 'quarter'
  | 'pill'
  | 'square'
  | 'arch'
  | 'sparkle'
  | 'flower'
  | 'burst'
  | 'ring'
  | 'plus'
  | 'squiggle'
  | 'blob'
  | 'dots'

export type ChristmasMerchKind =
  | 'tree'
  | 'santa-hat'
  | 'gift'
  | 'stocking'
  | 'candycane'
  | 'bauble'
  | 'gingerbread'
  | 'bell'
  | 'mitten'
  | 'snowglobe'
  | 'wreath'
  | 'cocoa'

export type ShapeKind = StandardShapeKind | ChristmasMerchKind

export const SHAPE_KINDS: StandardShapeKind[] = [
  'circle',
  'half',
  'quarter',
  'pill',
  'square',
  'arch',
  'sparkle',
  'flower',
  'burst',
  'ring',
  'plus',
  'squiggle',
  'blob',
  'dots',
]

export const CHRISTMAS_MERCH_KINDS: ChristmasMerchKind[] = [
  'tree',
  'santa-hat',
  'gift',
  'stocking',
  'candycane',
  'bauble',
  'gingerbread',
  'bell',
  'mitten',
  'snowglobe',
  'wreath',
  'cocoa',
]

export const SHAPE_FILL = {
  sun: '#FFC700',
  cobalt: '#0069D6',
  plum: '#600061',
  ink: '#0B0B0D',
  paper: '#FFFFFF',
} as const

export type ShapeColor = keyof typeof SHAPE_FILL

const SPARKLE = pathOf('sparkle')
const FLOWER = pathOf('flower')
const BURST = pathOf('burst')
const BLOB = pathOf('blob')

const draw = (kind: ShapeKind, fill: string, color: ShapeColor = 'sun'): ReactNode => {
  switch (kind) {
    case 'circle':
      return <circle cx="50" cy="50" r="50" fill={fill} />
    case 'half':
      return <path d="M0 75A50 50 0 0 1 100 75Z" fill={fill} />
    case 'quarter':
      return <path d="M0 100V0A100 100 0 0 1 100 100Z" fill={fill} />
    case 'pill':
      return <rect x="0" y="30" width="100" height="40" rx="20" fill={fill} />
    case 'square':
      return <rect x="8" y="8" width="84" height="84" rx="18" fill={fill} />
    case 'arch':
      return <path d="M10 100V45a40 40 0 0 1 80 0v55Z" fill={fill} />
    case 'sparkle':
      return <path d={SPARKLE} fill={fill} />
    case 'flower':
      return <path d={FLOWER} fill={fill} />
    case 'burst':
      return <path d={BURST} fill={fill} />
    case 'blob':
      return <path d={BLOB} fill={fill} />
    case 'ring':
      return <circle cx="50" cy="50" r="38" fill="none" stroke={fill} strokeWidth="16" />
    case 'plus':
      return (
        <>
          <rect x="38" y="4" width="24" height="92" rx="12" fill={fill} />
          <rect x="4" y="38" width="92" height="24" rx="12" fill={fill} />
        </>
      )
    case 'squiggle':
      return (
        <path
          d="M6 58C18 30 30 30 38 50s20 22 28 0 20-22 28-4"
          fill="none"
          stroke={fill}
          strokeWidth="12"
          strokeLinecap="round"
        />
      )
    case 'dots':
      return (
        <>
          {[18, 50, 82].flatMap((cy) =>
            [18, 50, 82].map((cx) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="8" fill={fill} />)
          )}
        </>
      )

    /* Holiday & Christmas Merchandise */
    case 'tree':
      return (
        <g>
          <rect x="44" y="82" width="12" height="15" rx="3" fill="#78350F" />
          <path d="M16 82 Q50 86 84 82 L70 62 Q50 65 30 62 Z" fill="#15803D" />
          <path d="M22 64 Q50 68 78 64 L66 45 Q50 48 34 45 Z" fill="#16A34A" />
          <path d="M28 47 Q50 51 72 47 L50 18 Z" fill="#22C55E" />
          <polygon
            points="50,8 53,17 62,17 55,23 57,32 50,27 43,32 45,23 38,17 47,17"
            fill="#FFC700"
          />
          <circle cx="32" cy="74" r="3.5" fill="#EF4444" />
          <circle cx="50" cy="74" r="3.5" fill="#FBBF24" />
          <circle cx="68" cy="74" r="3.5" fill="#3B82F6" />
          <circle cx="38" cy="56" r="3" fill="#EC4899" />
          <circle cx="62" cy="56" r="3" fill="#EF4444" />
          <circle cx="50" cy="38" r="3" fill="#FBBF24" />
        </g>
      )

    case 'santa-hat':
      return (
        <g>
          <path
            d="M22 72 C22 45 42 22 66 22 C78 22 84 30 84 42 C84 50 78 54 80 62 L82 72 Z"
            fill="#DC2626"
          />
          <rect x="14" y="68" width="72" height="18" rx="9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="82" cy="48" r="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
        </g>
      )

    case 'gift': {
      const boxColor = color === 'sun' ? '#DC2626' : SHAPE_FILL[color] || '#DC2626'
      const lidColor = color === 'sun' ? '#B91C1C' : '#0B0B0D'
      return (
        <g>
          <rect x="20" y="44" width="60" height="46" rx="6" fill={boxColor} />
          <rect x="16" y="36" width="68" height="12" rx="4" fill={lidColor} opacity="0.9" />
          <rect x="44" y="36" width="12" height="54" fill="#FFC700" />
          <rect x="20" y="60" width="60" height="12" fill="#FFC700" />
          <path d="M50 36 C40 20 24 22 34 34 C40 38 48 36 50 36" fill="#F59E0B" />
          <path d="M50 36 C60 20 76 22 66 34 C60 38 52 36 50 36" fill="#F59E0B" />
          <circle cx="50" cy="35" r="5" fill="#FFC700" />
        </g>
      )
    }

    case 'stocking':
      return (
        <g>
          <path d="M36 18 C30 10 38 4 44 12 L38 22" fill="none" stroke="#DC2626" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M32 24 L56 24 L56 56 C56 64 64 68 76 72 C84 75 84 84 76 88 C66 90 48 88 34 82 C24 76 24 64 26 56 Z"
            fill="#DC2626"
          />
          <path d="M26 56 C24 64 24 76 34 82 C30 76 28 66 30 56 Z" fill="#15803D" />
          <path d="M66 84 C76 84 80 80 76 72 C70 76 66 80 66 84 Z" fill="#15803D" />
          <rect x="26" y="18" width="34" height="14" rx="7" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <path d="M44 40 L44 50 M39 45 L49 45 M40 41 L48 49 M40 49 L48 41" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </g>
      )

    case 'candycane':
      return (
        <g>
          {/* Base white cane */}
          <path
            d="M44 88 L44 42 A18 18 0 0 1 80 42 L80 48"
            fill="none"
            stroke="#CBD5E1"
            strokeWidth="18"
            strokeLinecap="round"
          />
          <path
            d="M44 88 L44 42 A18 18 0 0 1 80 42 L80 48"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="16"
            strokeLinecap="round"
          />
          {/* Red peppermint stripes */}
          <path
            d="M44 88 L44 42 A18 18 0 0 1 80 42 L80 48"
            fill="none"
            stroke="#DC2626"
            strokeWidth="16"
            strokeDasharray="12 12"
            strokeDashoffset="2"
            strokeLinecap="round"
          />
          {/* Bow on stick */}
          <circle cx="44" cy="56" r="4.5" fill="#15803D" />
          <path d="M44 56 C36 50 32 60 42 58" fill="#16A34A" />
          <path d="M44 56 C52 50 56 60 46 58" fill="#16A34A" />
        </g>
      )

    case 'bauble': {
      const ballColor = color === 'sun' ? '#DC2626' : SHAPE_FILL[color] || '#DC2626'
      return (
        <g>
          <circle cx="50" cy="15" r="7" fill="none" stroke="#D97706" strokeWidth="2.5" />
          <rect x="42" y="20" width="16" height="8" rx="2" fill="#F59E0B" />
          <circle cx="50" cy="58" r="34" fill={ballColor} />
          <path
            d="M20 58 L27 52 L35 58 L42 52 L50 58 L57 52 L65 58 L72 52 L80 58"
            fill="none"
            stroke="#FFC700"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="35" cy="46" r="2.5" fill="#FFFFFF" />
          <circle cx="50" cy="46" r="2.5" fill="#FFFFFF" />
          <circle cx="65" cy="46" r="2.5" fill="#FFFFFF" />
          <circle cx="35" cy="70" r="2.5" fill="#FFFFFF" />
          <circle cx="50" cy="70" r="2.5" fill="#FFFFFF" />
          <circle cx="65" cy="70" r="2.5" fill="#FFFFFF" />
          <path
            d="M30 42 A26 26 0 0 1 48 32"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.5"
          />
        </g>
      )
    }

    case 'gingerbread':
      return (
        <g>
          <circle cx="50" cy="24" r="14" fill="#B45309" />
          <rect x="36" y="34" width="28" height="30" rx="8" fill="#B45309" />
          <path d="M38 38 L20 50 C17 53 22 58 26 55 L38 46 Z" fill="#B45309" />
          <path d="M62 38 L80 50 C83 53 78 58 74 55 L62 46 Z" fill="#B45309" />
          <path d="M38 60 L28 82 C26 86 32 89 35 85 L44 64 Z" fill="#B45309" />
          <path d="M62 60 L72 82 C74 86 68 89 65 85 L56 64 Z" fill="#B45309" />
          <circle cx="45" cy="22" r="2" fill="#FFFFFF" />
          <circle cx="55" cy="22" r="2" fill="#FFFFFF" />
          <path d="M45 28 Q50 33 55 28" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <path d="M44 36 L56 40 L56 36 L44 40 Z" fill="#DC2626" />
          <circle cx="50" cy="38" r="2" fill="#DC2626" />
          <circle cx="50" cy="48" r="3" fill="#15803D" />
          <circle cx="50" cy="56" r="3" fill="#DC2626" />
          <path d="M20 50 Q23 53 26 51" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <path d="M74 51 Q77 53 80 50" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <path d="M28 82 Q32 84 35 82" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <path d="M65 82 Q68 84 72 82" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </g>
      )

    case 'bell':
      return (
        <g>
          <circle cx="50" cy="18" r="7" fill="none" stroke="#D97706" strokeWidth="2.5" />
          <path
            d="M40 25 C40 25 32 54 22 68 C20 72 24 76 30 76 L70 76 C76 76 80 72 78 68 C68 54 60 25 60 25 Z"
            fill="#FBBF24"
          />
          <ellipse cx="50" cy="76" rx="26" ry="6" fill="#F59E0B" />
          <circle cx="50" cy="83" r="6" fill="#78350F" />
          <path d="M42 22 C34 16 32 8 40 10 C46 12 45 18 42 22" fill="#15803D" />
          <path d="M58 22 C66 16 68 8 60 10 C54 12 55 18 58 22" fill="#15803D" />
          <circle cx="50" cy="22" r="3.5" fill="#DC2626" />
          <path d="M50 22 C42 16 38 26 48 24" fill="#DC2626" />
          <path d="M50 22 C58 16 62 26 52 24" fill="#DC2626" />
        </g>
      )

    case 'mitten': {
      const mittenColor = color === 'sun' ? '#DC2626' : SHAPE_FILL[color] || '#DC2626'
      return (
        <g>
          <path
            d="M32 72 L32 38 C32 24 44 16 54 16 C64 16 74 24 74 38 L74 72 Z"
            fill={mittenColor}
          />
          <path
            d="M32 58 C22 56 16 48 20 40 C24 34 32 44 32 48 Z"
            fill={mittenColor}
          />
          <rect x="26" y="70" width="54" height="16" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="38" y1="72" x2="38" y2="84" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="46" y1="72" x2="46" y2="84" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="54" y1="72" x2="54" y2="84" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="62" y1="72" x2="62" y2="84" stroke="#CBD5E1" strokeWidth="2" />
          <line x1="70" y1="72" x2="70" y2="84" stroke="#CBD5E1" strokeWidth="2" />
          <path
            d="M53 34 L53 52 M44 43 L62 43 M47 37 L59 49 M47 49 L59 37"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>
      )
    }

    case 'snowglobe':
      return (
        <g>
          <path d="M26 84 L32 72 L68 72 L74 84 Z" fill="#78350F" />
          <rect x="22" y="84" width="56" height="8" rx="3" fill="#92400E" />
          <rect x="42" y="76" width="16" height="6" rx="1" fill="#FFC700" />
          <circle cx="50" cy="46" r="32" fill="#E0F2FE" stroke="#93C5FD" strokeWidth="2" />
          <path d="M22 62 Q50 56 78 62 A32 32 0 0 1 22 62 Z" fill="#FFFFFF" />
          <polygon points="50,30 42,44 46,44 38,54 62,54 54,44 58,44" fill="#15803D" />
          <polygon points="50,26 51,29 54,29 52,31 53,34 50,32 47,34 48,31 46,29 49,29" fill="#FFC700" />
          <rect x="48" y="54" width="4" height="6" fill="#78350F" />
          <circle cx="36" cy="38" r="1.5" fill="#FFFFFF" />
          <circle cx="64" cy="40" r="1.5" fill="#FFFFFF" />
          <circle cx="42" cy="48" r="1.5" fill="#FFFFFF" />
          <circle cx="60" cy="48" r="1.5" fill="#FFFFFF" />
          <circle cx="40" cy="28" r="1.2" fill="#FFFFFF" />
          <circle cx="60" cy="30" r="1.2" fill="#FFFFFF" />
          <path d="M30 32 A24 24 0 0 1 44 24" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </g>
      )

    case 'wreath':
      return (
        <g>
          <circle cx="50" cy="50" r="32" fill="none" stroke="#15803D" strokeWidth="18" strokeLinecap="round" />
          <circle cx="50" cy="50" r="32" fill="none" stroke="#16A34A" strokeWidth="14" strokeDasharray="16 8" strokeLinecap="round" />
          <circle cx="28" cy="36" r="3" fill="#DC2626" />
          <circle cx="33" cy="33" r="3" fill="#DC2626" />
          <circle cx="32" cy="39" r="2.5" fill="#DC2626" />
          <circle cx="68" cy="34" r="3" fill="#DC2626" />
          <circle cx="73" cy="38" r="3" fill="#DC2626" />
          <circle cx="66" cy="40" r="2.5" fill="#DC2626" />
          <circle cx="30" cy="64" r="3" fill="#DC2626" />
          <circle cx="35" cy="68" r="3" fill="#DC2626" />
          <circle cx="70" cy="64" r="3" fill="#DC2626" />
          <circle cx="65" cy="68" r="3" fill="#DC2626" />
          <circle cx="50" cy="74" r="4.5" fill="#DC2626" />
          <path d="M50 74 C40 66 32 78 46 76" fill="#DC2626" />
          <path d="M50 74 C60 66 68 78 54 76" fill="#DC2626" />
          <path d="M48 76 L42 90 L46 88 L50 78" fill="#B91C1C" />
          <path d="M52 76 L58 90 L54 88 L50 78" fill="#B91C1C" />
        </g>
      )

    case 'cocoa': {
      const mugColor = color === 'sun' ? '#DC2626' : SHAPE_FILL[color] || '#DC2626'
      return (
        <g>
          <path d="M68 46 C82 46 82 72 68 72" fill="none" stroke={mugColor} strokeWidth="8" strokeLinecap="round" />
          <rect x="24" y="38" width="46" height="46" rx="8" fill={mugColor} />
          <ellipse cx="47" cy="38" rx="21" ry="6" fill="#582914" />
          <path d="M54 44 L64 22 C66 18 72 20 70 24" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          <path d="M54 44 L64 22 C66 18 72 20 70 24" fill="none" stroke="#DC2626" strokeWidth="5" strokeDasharray="4 4" strokeLinecap="round" />
          <rect x="34" y="34" width="8" height="6" rx="2" fill="#FFFFFF" />
          <rect x="46" y="35" width="7" height="6" rx="2" fill="#FFFFFF" />
          <path d="M36 26 Q40 20 36 14" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <path d="M46 24 Q50 18 46 12" fill="none" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
          <path d="M47 52 L47 68 M39 60 L55 60 M41 54 L53 66 M41 66 L53 54" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
        </g>
      )
    }
  }
}

/** A flat, decorative shape. Always hidden from assistive tech. */
const Shape = ({
  kind,
  color = 'sun',
  className,
  style,
}: {
  kind: ShapeKind
  color?: ShapeColor
  className?: string
  style?: CSSProperties
}) => (
  <svg
    viewBox="0 0 100 100"
    aria-hidden="true"
    focusable="false"
    overflow="visible"
    className={className}
    style={style}
  >
    {draw(kind, SHAPE_FILL[color], color)}
  </svg>
)

export default Shape
