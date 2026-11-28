import { useId } from 'react';
import { FLAVORS_BY_ID } from '../flavors';

const R = 48; // scoop radius
const STEP = 42; // vertical distance between stacked scoops
const CONE_H = 120;
const W = 200;
const CX = W / 2;

const DOTS = [
  [-22, -18], [10, -28], [26, -8], [-6, -4], [-30, 2], [14, 6], [-12, -32],
];
const SPRINKLES = [
  [-24, -16, 30, '#FF5C8A'], [8, -30, -40, '#4FC3F7'], [26, -6, 70, '#FFD54F'],
  [-4, -2, -20, '#81C784'], [-32, 2, 50, '#BA68C8'], [16, 8, 10, '#FF8A65'],
  [-12, -34, 80, '#4DB6AC'],
];

export function scoopPath(cx, cy, r) {
  const w = (2 * r) / 4;
  let d = `M ${cx - r} ${cy} A ${r} ${r * 0.92} 0 0 1 ${cx + r} ${cy}`;
  for (let k = 0; k < 4; k++) d += ` q ${-w / 2} ${r * 0.3} ${-w} 0`;
  return d + ' Z';
}

export function ScoopLabel({ cx, cy, r = R, flavorId, label }) {
  const f = FLAVORS_BY_ID[flavorId] || FLAVORS_BY_ID.vanilla;
  return (
    <text
      x={cx}
      y={cy - r * 0.12}
      textAnchor="middle"
      dominantBaseline="middle"
      fontSize={r * 0.5}
      fontWeight={800}
      fontFamily="'Baloo 2', system-ui, sans-serif"
      fill={f.dark ? '#fff' : '#5a3a22'}
      stroke={f.dark ? 'rgba(0,0,0,.35)' : 'rgba(255,255,255,.85)'}
      strokeWidth={3}
      paintOrder="stroke"
    >
      {label}
    </text>
  );
}

const CANDY = ['#E3263B', '#FFD23F', '#2DB34A', '#2F6FE0', '#FF8A1F', '#7B4B2A'];
const SPRINKLE_COLORS = ['#FF5C8A', '#4FC3F7', '#FFD54F', '#81C784', '#BA68C8', '#FF8A65'];

function dripPath(cx, cy, r) {
  const y0 = cy - r * 0.42;
  let d = `M ${cx - r * 0.97} ${y0} A ${r * 0.99} ${r * 0.92} 0 0 1 ${cx + r * 0.97} ${y0}`;
  const drips = [[0.78, 13], [0.5, 7], [0.22, 17], [-0.12, 9], [-0.42, 15], [-0.72, 8]];
  for (const [fx, len] of drips) {
    const x = cx + fx * r;
    d += ` L ${x + 6} ${y0} C ${x + 6} ${y0 + len + 6}, ${x - 6} ${y0 + len + 6}, ${x - 6} ${y0}`;
  }
  return d + ` L ${cx - r * 0.97} ${y0} Z`;
}

// A topping drawn on a scoop centered at (cx, cy). `s` scales it.
export function Topping({ id, cx, cy, r = R }) {
  const s = r / R;
  const top = cy - r * 0.92;
  const spots = [[-26, -24], [-8, -36], [12, -30], [28, -18], [-34, -8], [-14, -16], [6, -14], [24, -4], [-2, -26]];
  switch (id) {
    case 'sprinkles':
      return (
        <g>
          {[...spots, [-20, -4], [16, -40], [36, -10]].map(([x, y], k) => (
            <rect key={k} x={cx + x * s - 5 * s} y={cy + y * s - 1.6 * s} width={10 * s} height={3.2 * s} rx={1.6 * s}
              fill={SPRINKLE_COLORS[k % SPRINKLE_COLORS.length]} transform={`rotate(${(k * 47) % 180} ${cx + x * s} ${cy + y * s})`} />
          ))}
        </g>
      );
    case 'mms':
      return (
        <g>
          {spots.map(([x, y], k) => (
            <g key={k}>
              <ellipse cx={cx + x * s} cy={cy + y * s} rx={6.5 * s} ry={5.5 * s} fill={CANDY[k % CANDY.length]} stroke="rgba(0,0,0,.25)" strokeWidth={1} />
              <ellipse cx={cx + x * s - 2 * s} cy={cy + y * s - 2 * s} rx={2 * s} ry={1.2 * s} fill="#fff" opacity={0.6} />
            </g>
          ))}
        </g>
      );
    case 'fudge':
    case 'caramel': {
      const fill = id === 'fudge' ? '#4A2512' : '#D98A2B';
      return (
        <g>
          <path d={dripPath(cx, cy, r)} fill={fill} opacity={id === 'fudge' ? 1 : 0.92} />
          <ellipse cx={cx - r * 0.4} cy={cy - r * 0.68} rx={r * 0.2} ry={r * 0.07} fill="#fff" opacity={0.35} transform={`rotate(-20 ${cx - r * 0.4} ${cy - r * 0.68})`} />
        </g>
      );
    }
    case 'whipped':
      return (
        <g stroke="#e8dfe6" strokeWidth={2}>
          <ellipse cx={cx} cy={top + 4 * s} rx={r * 0.62} ry={r * 0.2} fill="#fff" />
          <ellipse cx={cx} cy={top - 6 * s} rx={r * 0.45} ry={r * 0.18} fill="#fff" />
          <ellipse cx={cx} cy={top - 15 * s} rx={r * 0.28} ry={r * 0.15} fill="#fff" />
          <path d={`M ${cx - 8 * s} ${top - 20 * s} Q ${cx} ${top - 36 * s} ${cx + 6 * s} ${top - 22 * s}`} fill="#fff" />
        </g>
      );
    case 'cherry':
      return (
        <g>
          <path d={`M ${cx} ${top - 6 * s} q ${6 * s} ${-18 * s} ${18 * s} ${-22 * s}`} stroke="#3d7a2a" strokeWidth={3 * s} fill="none" />
          <circle cx={cx} cy={top} r={11 * s} fill="#E3263B" />
          <circle cx={cx - 4 * s} cy={top - 4 * s} r={3 * s} fill="#fff" opacity={0.6} />
        </g>
      );
    case 'cookie':
      return (
        <g>
          {spots.map(([x, y], k) => (
            <polygon key={k} fill={k % 3 ? '#6B4423' : '#3B2314'}
              points={`${cx + x * s - 5 * s},${cy + y * s} ${cx + x * s - 1 * s},${cy + y * s - 5 * s} ${cx + x * s + 5 * s},${cy + y * s - 2 * s} ${cx + x * s + 3 * s},${cy + y * s + 4 * s}`} />
          ))}
        </g>
      );
    case 'gummy':
      return (
        <g opacity={0.92}>
          {[[-22, -26, '#FF4D6D'], [6, -36, '#3FD07B'], [26, -16, '#FFB020'], [-6, -12, '#9B6BFF']].map(([x, y, c], k) => {
            const bx = cx + x * s, by = cy + y * s;
            return (
              <g key={k} fill={c} transform={`rotate(${k * 25 - 30} ${bx} ${by})`}>
                <circle cx={bx - 3.5 * s} cy={by - 8 * s} r={2.2 * s} />
                <circle cx={bx + 3.5 * s} cy={by - 8 * s} r={2.2 * s} />
                <circle cx={bx} cy={by - 5 * s} r={4.5 * s} />
                <ellipse cx={bx} cy={by + 3 * s} rx={5.5 * s} ry={6.5 * s} />
              </g>
            );
          })}
        </g>
      );
    default:
      return null;
  }
}

export function Scoop({ cx, cy, r = R, flavorId, label, className }) {
  const f = FLAVORS_BY_ID[flavorId] || FLAVORS_BY_ID.vanilla;
  const s = r / R;
  return (
    <g className={className}>
      <path d={scoopPath(cx, cy, r)} fill={f.color} stroke="rgba(80,40,20,.25)" strokeWidth={2} />
      {f.dots &&
        DOTS.map(([x, y], i) => (
          <circle key={i} cx={cx + x * s} cy={cy + y * s} r={3.5 * s} fill={f.dots} />
        ))}
      {f.sprinkles &&
        SPRINKLES.map(([x, y, rot, c], i) => (
          <rect
            key={i}
            x={cx + x * s - 5 * s}
            y={cy + y * s - 1.5 * s}
            width={10 * s}
            height={3 * s}
            rx={1.5 * s}
            fill={c}
            transform={`rotate(${rot} ${cx + x * s} ${cy + y * s})`}
          />
        ))}
      <ellipse cx={cx - r * 0.45} cy={cy - r * 0.5} rx={r * 0.18} ry={r * 0.1} fill="#fff" opacity={0.45} transform={`rotate(-30 ${cx - r * 0.45} ${cy - r * 0.5})`} />
      {label && <ScoopLabel cx={cx} cy={cy} r={r} flavorId={flavorId} label={label} />}
    </g>
  );
}

/**
 * scoops: [{ flavor, label }]
 * next: label for the dashed "next scoop" placeholder (or null)
 */
export default function Cone({ scoops = [], next = null, topping = null, animateLast = false, className = '', style }) {
  const pid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const slots = scoops.length + (next ? 1 : 0);
  const topPad = R + 14 + (topping ? 30 : 0);
  const H = CONE_H + 12 + Math.max(slots - 1, 0) * STEP + topPad;
  const coneTop = H - CONE_H - 4;
  const cy = (i) => coneTop - 8 - i * STEP;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={`cone ${className}`} style={style} role="img" aria-label={`Ice cream cone with ${scoops.length} scoops`}>
      <defs>
        <pattern id={`waffle${pid}`} width="18" height="18" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="18" height="18" fill="#E9A65A" />
          <path d="M0 0H18M0 0V18" stroke="#C47F35" strokeWidth="3" />
        </pattern>
      </defs>

      {scoops.map((s, i) => (
        <Scoop
          key={i}
          cx={CX}
          cy={cy(i)}
          flavorId={s.flavor}
          label={s.label}
          className={animateLast && i === scoops.length - 1 ? 'scoop-drop' : ''}
        />
      ))}

      {next && (
        <g opacity={0.6}>
          <path d={scoopPath(CX, cy(scoops.length), R)} fill="rgba(255,255,255,.55)" stroke="#c79bb0" strokeWidth={3} strokeDasharray="8 7" />
          <text x={CX} y={cy(scoops.length) - 6} textAnchor="middle" dominantBaseline="middle" fontSize={20} fontWeight={800} fontFamily="'Baloo 2', system-ui, sans-serif" fill="#a0708a">
            {next}
          </text>
        </g>
      )}

      {topping && scoops.length > 0 && (
        <g className="topping-pop">
          <Topping id={topping} cx={CX} cy={cy(scoops.length - 1)} />
          {scoops[scoops.length - 1].label && (
            <ScoopLabel cx={CX} cy={cy(scoops.length - 1)} flavorId={scoops[scoops.length - 1].flavor} label={scoops[scoops.length - 1].label} />
          )}
        </g>
      )}

      {/* cone */}
      <path d={`M ${CX - 60} ${coneTop} L ${CX + 60} ${coneTop} L ${CX} ${H - 2} Z`} fill={`url(#waffle${pid})`} stroke="#B8732C" strokeWidth={3} strokeLinejoin="round" />
      <rect x={CX - 66} y={coneTop - 6} width={132} height={16} rx={8} fill="#D98E3F" stroke="#B8732C" strokeWidth={2} />
    </svg>
  );
}

export function MiniScoop({ flavorId, size = 70 }) {
  return (
    <svg viewBox="0 0 100 80" width={size} height={size * 0.8} aria-hidden="true">
      <Scoop cx={50} cy={50} r={40} flavorId={flavorId} />
    </svg>
  );
}

export function MiniTopping({ toppingId, size = 80 }) {
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
      <Scoop cx={50} cy={64} r={40} flavorId="vanilla" />
      <Topping id={toppingId} cx={50} cy={64} r={40} />
    </svg>
  );
}
