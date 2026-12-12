import { useId } from 'react'

const darkSeeds = [
  'translate(14 20) rotate(18)',
  'translate(58 9) rotate(-34)',
  'translate(101 27) rotate(62)',
  'translate(33 58) rotate(-8) scale(.85)',
  'translate(80 66) rotate(142)',
  'translate(119 88) rotate(28) scale(.9)',
  'translate(12 101) rotate(-58)',
  'translate(57 112) rotate(102) scale(.8)',
  'translate(95 122) rotate(-120)'
]
const lightSeeds = [
  'translate(40 34) rotate(75) scale(.8)',
  'translate(112 54) rotate(-20) scale(.75)',
  'translate(34 86) rotate(160) scale(.8)',
  'translate(84 98) rotate(40) scale(.7)'
]

/**
 * DESIGN.md › Shapes › Background pattern: pitaya seeds over the whole screen,
 * flat, still and of very low contrast. Only on screens without work in them
 * (sign in, sign up, page errors), always under a card.
 */
export function SeedPattern() {
  // Some React versions put characters in ids that SVG references do not take.
  const id = `seeds${useId().replace(/[^\w-]/g, '')}`
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0">
      <svg className="block size-full">
        <defs>
          <path
            id={`${id}-seed`}
            d="M0-3.4C1.7-1.5 2.1-.2 2.1 1 2.1 2.3 1.2 3.1 0 3.1S-2.1 2.3-2.1 1C-2.1-.2-1.7-1.5 0-3.4Z"
          />
          <pattern id={`${id}-seeds`} width="132" height="132" patternUnits="userSpaceOnUse">
            <g className="fill-seed">
              {darkSeeds.map((transform) => (
                <use key={transform} href={`#${id}-seed`} transform={transform} />
              ))}
            </g>
            <g className="fill-seed-light">
              {lightSeeds.map((transform) => (
                <use key={transform} href={`#${id}-seed`} transform={transform} />
              ))}
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${id}-seeds)`} />
      </svg>
    </div>
  )
}
