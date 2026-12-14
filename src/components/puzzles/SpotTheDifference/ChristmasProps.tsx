import { Band, FINE, INK } from './SceneFrame';
import { Grounded, type PropArt } from './Props';

// The Christmas scene's ground objects, each drawn about where it stands.

const SNOW = '#fbfcfd';

/** A snowman in a top hat, a bobble hat, or bare-headed. */
export function Snowman({ v, fill, outline, accent }: PropArt & { accent: string }) {
  return <Grounded width={44} outline={outline} tufts={false}>
    <path d="M-17 -44 L-34 -58 M-28 -53 L-33 -48 M17 -44 L34 -58 M28 -53 L33 -48" fill="none" stroke={outline ? INK : '#8a6a4f'} strokeWidth="2.5" />
    <circle cy="-22" r="22" fill={fill(SNOW)} />
    <circle cy="-56" r="15" fill={fill(SNOW)} />
    <g fill={INK} stroke="none">
      <circle cx="-5" cy="-60" r="1.8" /><circle cx="5" cy="-60" r="1.8" />
      <circle cy="-28" r="2" /><circle cy="-17" r="2" />
      {[-6, -2, 2, 6].map(x => <circle key={x} cx={x} cy={-49 + Math.abs(x) * .3} r="1.1" />)}
    </g>
    <path d="M0 -55 L13 -53 L0 -51Z" fill={fill('#e8954f')} strokeWidth="1.6" />
    <path d="M-14 -44 Q0 -38 14 -44 V-38 Q0 -32 -14 -38Z" fill={fill(accent)} strokeWidth="2" />
    <path d="M7 -37 L10 -22 L16 -24 L13 -39" fill={fill(accent)} strokeWidth="2" />
    {v === 0 && <g fill={fill('#4a4f4a')} strokeWidth="2.2">
      <path d="M-17 -68 H17 V-73 H-17Z" />
      <path d="M-11 -72 V-92 H11 V-72Z" />
      <path d="M-11 -78 H11" fill="none" stroke={outline ? INK : accent} strokeWidth="3" />
    </g>}
    {v === 1 && <g strokeWidth="2.2">
      <path d="M-14 -66 Q-14 -84 0 -84 Q14 -84 14 -66Z" fill={fill(accent)} />
      <path d="M-15 -66 H15 V-71 H-15Z" fill={fill(SNOW)} />
      <circle cy="-88" r="5.5" fill={fill(SNOW)} />
    </g>}
  </Grounded>;
}

/** A reindeer facing right, with branching antlers, none, or a bobble hat. */
export function Reindeer({ v, fill, outline }: PropArt) {
  const fur = fill('#b98a5e');
  return <Grounded width={50} outline={outline}>
    <path d="M-15 -20 V0 M-8 -18 V0 M10 -18 V0 M16 -20 V0" fill="none" strokeWidth="3.4" />
    <path d="M-23 -30 l-6 -5 l1 7Z" fill={fur} strokeWidth="2" />
    <ellipse cy="-27" rx="23" ry="11" fill={fur} />
    <path d="M-12 -21 Q0 -17 12 -21" fill="none" stroke={outline ? INK : '#e9dcc6'} strokeWidth={FINE} />
    <Band d="M14 -32 Q20 -40 24 -48" colour={fur} width={12} />
    {v === 0 && <g fill="none" strokeWidth="2.8">
      <path d="M21 -55 Q16 -64 18 -74 M18 -66 L11 -70 M19 -72 L14 -78" />
      <path d="M29 -55 Q32 -64 30 -75 M31 -64 L38 -68 M30 -71 L36 -78" />
    </g>}
    <path d="M17 -55 l-7 -3 l5 6Z" fill={fur} strokeWidth="2" />
    <ellipse cx="27" cy="-50" rx="10" ry="8" fill={fur} />
    <circle cx="37" cy="-49" r="3.6" fill={fill('#d9574f')} strokeWidth="2" />
    <circle cx="27" cy="-53" r="1.6" fill={INK} stroke="none" />
    {v === 2 && <g strokeWidth="2.2">
      <path d="M17 -55 Q18 -72 30 -70 Q38 -66 36 -56Z" fill={fill('#d9574f')} />
      <path d="M16 -54 Q26 -59 37 -55" fill="none" stroke={outline ? INK : SNOW} strokeWidth="4" />
      <circle cx="31" cy="-72" r="4.5" fill={fill(SNOW)} />
    </g>}
  </Grounded>;
}

/** A wooden sledge carrying one, two or three presents. */
export function Sledge({ v, fill, outline, colours }: PropArt & { colours: readonly string[] }) {
  const boxes = [[-24, 18, 16], [-4, 16, 22], [-18, 14, 12]] as const;
  return <Grounded width={70} outline={outline}>
    <path d="M-34 0 H26 Q38 0 38 -12" fill="none" strokeWidth="3" />
    <path d="M-26 0 V-10 M18 0 V-10" fill="none" strokeWidth="3" />
    <path d="M-32 -10 H30 V-17 H-32Z" fill={fill('#c59a6a')} strokeWidth="2.4" />
    {boxes.slice(0, v + 1).map(([x, w, h], i) => {
      const y = i === 2 ? -17 - 16 - h : -17 - h;
      const mid = x + w / 2;
      return <g key={i} strokeWidth="2.2">
        <rect x={x} y={y} width={w} height={h} fill={fill(colours[i % colours.length])} />
        <path d={`M${mid} ${y} V${y + h}`} fill="none" stroke={outline ? INK : '#f2d27a'} strokeWidth="3" />
        <path d={`M${mid} ${y} q-6 -7 -7 -1 q2 3 7 1 q6 -7 7 -1 q-2 3 -7 1`} fill={fill('#f2d27a')} strokeWidth="1.6" />
      </g>;
    })}
  </Grounded>;
}
