// Small looping diagrams for the "What we build" rows (globals.css, "Systems diagrams").
// Every diagram is drawn in its finished state; with motion allowed and the row in view, one shared 6s loop
// replays it: data-s="1..5" marks the step an element appears at, data-r="1..4" the window a comet runs in.
import type { ReactNode } from 'react'

const Box = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 280 140" className="sys-svg" aria-hidden="true">
    {children}
  </svg>
)
const Comet = ({ d, r }: { d: string; r: number }) => (
  <path className="sys-comet" data-r={r} d={d} pathLength={100} />
)
const Check = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path className="sys-tick" d={`M${x - 4 * s} ${y}l${3 * s} ${3 * s} ${5.5 * s}-${6 * s}`} />
)

export function Understand() {
  const lines = [
    [40, 54, true],
    [52, 40, false],
    [64, 50, true],
    [76, 36, false],
    [88, 46, false],
    [100, 52, true],
  ] as const
  const fields = ['invoice_no', 'total', 'due_date']
  const hits = lines.filter((l) => l[2])
  return (
    <Box>
      <rect className="sys-paper" x="40" y="18" width="80" height="104" rx="9" />
      {lines.map(([y, w]) => (
        <path key={y} className="sys-line" d={`M54 ${y}h${w}`} />
      ))}
      {hits.map(([y, w], i) => (
        <path key={y} className="sys-line sys-dark" data-s={i + 1} d={`M54 ${y}h${w}`} />
      ))}
      <rect className="sys-scan" x="36" y="18" width="88" height="2" rx="1" />
      {hits.map(([y], i) => {
        const fy = 30 + i * 36
        return (
          <g key={y} data-s={i + 2}>
            <path className="sys-wire" d={`M124 ${y}C148 ${y} 146 ${fy} 168 ${fy}`} />
            <rect className="sys-chip" x="168" y={fy - 10} width="88" height="20" rx="10" />
            <circle className="sys-dot" cx="180" cy={fy} r="3" />
            <text className="sys-mono" x="189" y={fy + 3}>
              {fields[i]}
            </text>
          </g>
        )
      })}
    </Box>
  )
}

export function Decide() {
  const up = 'M141 70C170 70 172 36 202 36'
  const down = 'M141 70C170 70 172 104 202 104'
  return (
    <Box>
      <path className="sys-wire" d="M42 70H99" />
      <path className="sys-wire" d={up} />
      <path className="sys-wire sys-faint" d={down} />
      <Comet r={1} d="M42 70H99" />
      <Comet r={3} d={up} />
      <circle className="sys-ink" cx="36" cy="70" r="8" />
      <text className="sys-mono sys-mute" x="20" y="96">
        input
      </text>
      <path className="sys-paper" d="M120 49L141 70 120 91 99 70Z" />
      <path className="sys-paper sys-dark-stroke" data-s={2} d="M120 49L141 70 120 91 99 70Z" />
      <circle className="sys-dot" cx="120" cy="70" r="3" />
      <text className="sys-mono sys-mute" x="99" y="112">
        rules · model
      </text>
      <g data-s={4}>
        <rect className="sys-ink" x="202" y="24" width="56" height="24" rx="12" />
        <path className="sys-tick sys-on-ink" d="M216 36l3 3 6-6.5" />
        <text className="sys-mono sys-on-ink-text" x="230" y="39">
          ok
        </text>
      </g>
      <rect className="sys-paper sys-faint" x="202" y="92" width="56" height="24" rx="12" />
      <text className="sys-mono sys-mute" x="214" y="107">
        review
      </text>
    </Box>
  )
}

export function Act() {
  const nodes = [
    { x: 50, label: 'trigger' },
    { x: 140, label: 'update' },
    { x: 230, label: 'notify' },
  ]
  return (
    <Box>
      <path className="sys-wire" d="M70 62H210" />
      <Comet r={2} d="M70 62H120" />
      <Comet r={4} d="M160 62H210" />
      {nodes.map((n, i) => (
        <g key={n.x}>
          <rect className="sys-paper" x={n.x - 20} y="42" width="40" height="40" rx="11" />
          <g data-s={i * 2 + 1}>
            <rect className="sys-ink" x={n.x - 20} y="42" width="40" height="40" rx="11" />
            <path className="sys-tick sys-on-ink" d={`M${n.x - 7} 62l5 5 9-10`} />
          </g>
          <text className="sys-mono sys-mute" x={n.x} y="102" textAnchor="middle">
            {n.label}
          </text>
        </g>
      ))}
    </Box>
  )
}

export function Build() {
  const bars = [16, 26, 20, 34]
  return (
    <Box>
      <rect className="sys-paper" x="30" y="14" width="220" height="112" rx="11" />
      <path className="sys-wire sys-faint" d="M30 32H250" />
      {[42, 52, 62].map((x) => (
        <circle key={x} className="sys-dot sys-faint-fill" cx={x} cy="23" r="3" />
      ))}
      <rect className="sys-block" data-s={1} x="40" y="42" width="46" height="74" rx="6" />
      <rect className="sys-block" data-s={2} x="96" y="42" width="144" height="16" rx="5" />
      <rect className="sys-block" data-s={3} x="96" y="66" width="68" height="50" rx="6" />
      <g data-s={4}>
        <rect className="sys-block" x="172" y="66" width="68" height="50" rx="6" />
        {bars.map((h, i) => (
          <rect key={i} className="sys-ink" x={182 + i * 13} y={108 - h} width="7" height={h} rx="2" />
        ))}
      </g>
      <g data-s={5}>
        <Check x={130} y={91} s={1.4} />
      </g>
    </Box>
  )
}
