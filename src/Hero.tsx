import { en } from './copy'
import { Bloom, Leaf, Sprig, Spray, rand, Gradient, heart } from './Botany'
import { stem, fresh } from './model'
import { Bow, Lace, Pattern } from './Wrap'
import { memo } from 'react'
export function BowMark({ size = 52 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.79} viewBox="-116 -58 232 174" aria-hidden>
      <Bow c="#cd7586" small />
    </svg>
  )
}
export function Ornament({ bow = false }: { bow?: boolean }) {
  return (
    <span className={'ornament ' + (bow ? 'withbow' : '')} aria-hidden>
      {bow && <BowMark size={48} />}
    </span>
  )
}
const leafs = [
  [168, 200, -62, 1.32],
  [183, 166, -33, 1.5],
  [246, 137, -15, 1.58],
  [361, 147, 23, 1.46],
  [449, 185, 52, 1.35],
  [436, 253, 74, 1.29],
  [150, 272, -93, 1.42],
  [400, 299, 103, 1.35],
  [239, 320, -127, 1],
  [159, 308, -109, 0.85],
]
const clusters: [number, number, number, number, number, string][] = [
  [0, 228, 158, -39, 0.92, '#de6f7e'],
  [1, 307, 129, 6, 0.91, '#ffd6c1'],
  [2, 388, 167, 36, 1.22, '#f396a6'],
  [7, 160, 215, -18, 0.58, '#fff9e3'],
  [0, 453, 236, 23, 0.77, '#b93453'],
  [0, 294, 210, 12, 1.13, '#c43051'],
  [2, 203, 250, -20, 1.38, '#f596a7'],
  [1, 374, 273, 15, 1.12, '#ffe2c9'],
  [0, 289, 313, 12, 0.83, '#ed8191'],
  [7, 427, 332, 7, 0.51, '#fff6df'],
  [7, 252, 181, -11, 0.43, '#fffaed'],
  [7, 284, 265, 0, 0.48, '#fffdf2'],
  [7, 134, 289, 12, 0.4, '#fff7de'],
  [7, 330, 166, 15, 0.36, '#fff9ee'],
  [0, 158, 161, -34, 0.45, '#f4959d'],
  [0, 451, 156, 36, 0.41, '#ed7289'],
]
export const BouquetHero = memo(function BouquetHero() {
  const w = fresh().w
  return (
    <svg
      viewBox="0 0 600 650"
      className="hero-art"
      role="img"
      aria-label={en.anArrangementOfBlushPeoniesCream}
    >
      <defs>
        <Gradient
          id="iv"
          colors={['#d9ac98', '#fff0d9', '#fffaf0', '#edd2b6', '#fff5df', '#d7af9b']}
          x={1}
          y={0.25}
        />
        <Gradient
          id="tissue"
          colors={['#ca8580', '#fbd9cb', '#ffece0', '#e9aca3', '#fbdaca', '#fff2dc']}
          x={0.9}
          y={0.25}
        />
        <Gradient
          id="fold"
          colors={['#c4827b', '#f9cec1', '#fff2e2', '#ecb3aa', '#f6cdc5', '#fff2df', '#c78981']}
          x={1}
          y={0}
        />
        <Pattern id="dots" c="#ba785c" k={3} s={29} />
        <filter id="papergrain">
          <feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" stitchTiles="stitch" />
        </filter>
      </defs>
      <g transform="rotate(9 300 314)">
        <g stroke="#bd846b" strokeWidth=".8">
          <path
            fill="url(#tissue)"
            d="M272 500L77 260L173 96L242 129L309 57L379 133L486 115L513 289L310 497Z"
          />
          <path
            fill="url(#iv)"
            d="M286 484L80 218L116 183L134 129L256 165L402 96L468 209L525 254L339 477Z"
          />
          <Lace d="M80 218L116 183L134 129L256 165L402 96L468 209L525 254" edge={3} c="#fff8e7" />
          <path fill="url(#iv)" d="M254 414L220 544L303 571L398 546L336 403Z" />
          <path fill="url(#fold)" d="M263 423L205 546L251 546L284 577L313 551L378 568L330 418Z" />
          <path
            fill="#a65752"
            opacity=".28"
            d="M278 428L245 542L224 542L275 451L284 566L296 423L364 560L305 456Z"
          />
          <Lace d="M205 546L251 546L284 577L313 551L378 568" edge={3} c="#fff6e5" />
        </g>
        {leafs.map(([x, y, r, s], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
            <Sprig k={i % 3 === 0 ? 44 : 48} c={['#72896c', '#839063', '#536d50'][i % 3]} />
          </g>
        ))}
        {Array.from({ length: 25 }, (_, i) => {
          const a = i * 0.94
          return (
            <Leaf
              key={i}
              x={296 + Math.sin(a) * 149}
              y={224 + Math.cos(a) * 86}
              c={['#466446', '#88945c', '#607b51', '#677345'][i % 4]}
              r={180 - a * 57 + rand(i) * 36}
              s={1 + rand(i) * 0.65}
              w={0.63 + rand(i) * 0.4}
            />
          )
        })}
        {[
          [117, 221, -47],
          [180, 111, -30],
          [347, 99, 22],
          [456, 192, 43],
          [502, 263, 62],
          [259, 92, -16],
          [405, 127, 45],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(.91)`}>
            <Spray k={16} c="#fff8e9" core="#c2964d" green="#768651" />
          </g>
        ))}
        {clusters.map(([k, x, y, a, s, c], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
            <g className="bloom" style={{ animationDelay: i * 23 + 'ms' }}>
              <Bloom b={{ ...stem(k), petal: c }} detail />
            </g>
          </g>
        ))}
        {[
          [341, 335, 67],
          [248, 327, -55],
          [436, 275, 77],
          [153, 330, -52],
          [310, 161, -7],
          [188, 191, -29],
          [339, 226, 15],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(.59)`}>
            <Spray k={16} c="#fff9e8" core="#e6ba67" green="#86935c" />
          </g>
        ))}
        {[-1, 1].map((j) => (
          <g key={j} transform={`translate(300 0) scale(${j} 1)`}>
            <path
              d="M-249 246Q-215 296 -178 309Q-132 347 43 425L12 464L-62 434Z"
              fill="url(#iv)"
              stroke="#d0a694"
            />
            <Lace d="M-249 246Q-215 296 -178 309Q-132 347 43 425" edge={3} c="#fff9ed" />
            <path
              d="M-228 282Q-165 349 -46 376Q-14 389 42 435L-52 459Q-171 382 -228 282Z"
              fill="url(#tissue)"
              stroke="#bd8277"
            />
            <path
              d="M-228 282Q-165 349 -46 376Q-14 389 42 435L-52 459Q-171 382 -228 282Z"
              fill="url(#dots)"
              opacity=".48"
            />
            <Lace d="M-228 282Q-165 349 -46 376Q-14 389 42 435" edge={3} c="#fff6dc" />
            <path d="M-208 310Q-137 398 8 433L-117 377L-29 428Z" fill="#ac675c" opacity=".37" />
            <path
              d="M-206 326L-111 412L-99 406L-33 450L6 424L-146 371Z"
              fill="url(#iv)"
              stroke="#d69a85"
            />
            <path d="M-170 353L-119 396L-23 437L-124 384Z" fill="#a04e47" opacity=".28" />
            <path d="M-194 338Q-114 398 -11 430" stroke="#fff7e1" strokeWidth="2.5" fill="none" />
          </g>
        ))}
        <g transform="translate(293 435) rotate(-10) scale(1.1 1.05)" className="knot">
          <g className="sway">
            <Bow w={{ ...w, tail: 110 }} c="#b93756" />
          </g>
        </g>
        <path
          d="M298 443Q322 499 388 467Q446 445 393 466Q332 499 298 443"
          fill="none"
          stroke="#ad7440"
          strokeWidth="1.6"
        />
        <g transform="translate(406 505) rotate(-31)">
          <path
            d="M-44 -37L-31 -49H31L44 -37V54H-44Z"
            fill="#a54b47"
            opacity=".22"
            transform="translate(1 5)"
          />
          <path d="M-44 -37L-31 -49H31L44 -37V54H-44Z" fill="#fff6de" stroke="#b38a5f" />
          <path d="M-39 -35L-29 -44H29L39 -35V49H-39Z" fill="none" stroke="#dcb982" />
          <circle cy="-36" r="4" stroke="#c69950" strokeWidth="2" fill="#904334" />
          <text textAnchor="middle" y="8" fill="#7a1f2e" fontFamily="Pinyon Script" fontSize="24">
            {en.forYou}
          </text>
          <path d={heart} transform="translate(0 29) scale(.51)" fill="#a12a42" />
        </g>
      </g>
    </svg>
  )
})
export function Drawing({ i }: { i: number }) {
  return (
    <svg
      viewBox="0 0 120 100"
      className="drawing"
      fill="none"
      stroke="#942f45"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {i === 0 ? (
        <g transform="rotate(14 60 50)">
          <path
            d="M50 92Q60 60 41 49M55 89Q55 49 77 32M58 91Q45 70 85 61M51 77Q21 76 21 54Q42 58 51 77M60 56Q65 42 91 41Q78 57 60 56"
            fill="#e7eadc"
          />
          {[
            [38, 40, 1],
            [78, 24, 0.85],
            [83, 58, 0.65],
          ].map(([x, y, s], j) => (
            <g
              key={j}
              transform={`translate(${x} ${y}) scale(${s})`}
              fill={j === 2 ? '#fff6ec' : '#f8d4d7'}
            >
              <path d="M-16 0Q-20 -15 -9 -14Q-2 -22 5 -14Q17 -15 16 -3Q22 12 9 14Q2 21 -9 14Q-21 12 -16 0Z" />
              <path d="M-13 -3Q-9 14 5 7Q17 2 8 -7Q0 -15 -6 -4Q-7 3 3 2L2 -3M-11 11Q5 17 14 3" />
            </g>
          ))}
        </g>
      ) : i === 1 ? (
        <g transform="translate(60 41) scale(.42 .32)">
          <Bow c="#cf667e" />
        </g>
      ) : i === 2 ? (
        <g transform="rotate(-9 58 51)">
          <rect x="16" y="22" width="80" height="64" rx="2" fill="#fff9ed" />
          <path d="M26 42H63M26 51H65M26 60H53M26 69H44" />
          <path d="M52 72Q60 39 105 9Q104 49 52 72" fill="#f3c5ca" />
          <path d="M46 82L94 24M67 58L69 45M78 44L90 40" />
        </g>
      ) : (
        <g transform="rotate(9 60 49)">
          <rect x="15" y="26" width="90" height="58" fill="#f8d7d7" />
          <path d="M15 84L60 45L105 84M15 26L60 62L105 26" fill="#ffefea" />
          <circle cx="60" cy="57" r="12" fill="#a12f48" />
          <path d={heart} fill="#f8d7d7" transform="translate(60 57) scale(.52)" />
          <path d="M20 16H6M11 42H0M28 8H21" />
        </g>
      )}
    </svg>
  )
}
