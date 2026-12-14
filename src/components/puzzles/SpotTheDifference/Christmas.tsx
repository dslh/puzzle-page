import { version, type Feature } from './generator';
import { ridge, sceneLayout, star } from './layout';
import SceneFrame, { Band, FAR, FINE, INK, LINE, type SceneProps } from './SceneFrame';
import { Robin } from './Props';
import { Reindeer, Sledge, Snowman } from './ChristmasProps';

const SNOW = '#fbfcfd';
const SKY = '#e4edf3';
const WALLS = ['#f1e3c8', '#e6d4c2', '#e8dcc9', '#dfe3d6'];
const DOORS = ['#c9675f', '#5f8f7a', '#4f7fae', '#a3706b'];
// Wrapping paper, baubles and the snowman's scarf. No colour is ever the
// only difference, so these can rotate freely with the palette.
const BRIGHT = ['#d9574f', '#4f82d6', '#e5b94e', '#9a6cc4', '#5fa47c'];
const GREEN = '#7fa57a';

/** A snowy cottage at Christmas, with a sleigh overhead and a decorated tree.
 * It uses the garden's ten slots, so the Christmas pictures change the same
 * places as the usual scene: the switch alters the pictures, never the answers'
 * places.
 */
export default function Christmas(props: SceneProps) {
  const { scene, second, outline, aspect } = props;
  const layout = sceneLayout(aspect, scene);
  const { width, height, dx, dy, transform } = layout;
  const fill = (colour: string) => outline ? '#fff' : colour;
  const v = (key: Feature) => version(scene, key, second);
  const art = (key: Feature) => ({ v: v(key), fill, outline });
  const bright = (i: number) => BRIGHT[(i + scene.palette) % BRIGHT.length];
  const snow = fill(SNOW);
  const lawn = dy * .48;
  const { at: hill, line: hillLine } = ridge(width, 168 + dy * .3, 13, 1.4);
  const door = fill(DOORS[scene.palette]);
  return (
    <SceneFrame {...props} layout={layout} paper={SKY}>
      <g strokeWidth={LINE}>
        <g transform={scene.backgroundFlipped ? `translate(${width} 0) scale(-1 1)` : undefined}>
          {/* Snowy hills with little fir trees along the top. */}
          <path d={`${hillLine} V${260 + lawn} H4Z`} fill={fill('#f2f6f8')} stroke="none" />
          <path d={hillLine} fill="none" stroke={FAR} strokeWidth={FINE} />
          <g stroke={FAR} strokeWidth={FINE}>
            {[.05, .13, .22, .52, .6, .68, .88, .95].filter((_, i) => (i + scene.decoration) % 3 !== 0).map((t, i) => {
              const x = t * width;
              const y = hill(x);
              const h = 20 + i % 3 * 5;
              return <path key={t} d={`M${x} ${y + 3} V${y - 2} M${x - 8} ${y - 2} L${x} ${y - h} L${x + 8} ${y - 2}Z`} fill={fill('#b9cdb6')} />;
            })}
          </g>
          {[[86 + dx * .1, 40 + dy * .1], [376 + dx * .55, 24 + dy * .1], [540 + dx * .95, 74 + dy * .12]].slice(0, scene.clouds).map(([x, y]) =>
            <path key={x} transform={`translate(${x} ${y}) scale(.6)`} d="M0 20 Q-8 6 7 5 Q9 -12 26 -6 Q42 -18 51 0 Q69 -2 68 13 Q82 23 65 27 H8 Q0 27 0 20Z" fill={snow} strokeWidth="3.4" />)}
          {/* Falling snow, the same in both pictures. */}
          <g fill={snow} strokeWidth="1.2">
            {[[.03, .08], [.13, .2], [.2, .05], [.36, .32], [.6, .05], [.66, .2], [.97, .1], [.92, .32], [.04, .38], [.28, .42]].map(([x, y]) =>
              <circle key={x + ',' + y} cx={x * width} cy={y * (height - 150)} r="2.6" />)}
          </g>
        </g>
        {/* The near snow rises over the far hills. */}
        <path d={`M4 ${237 + lawn} Q${width * .18} ${193 + lawn} ${width * .385} ${231 + lawn} Q${width * .647} ${176 + lawn} ${width - 4} ${231 + lawn} V${height - 16} Q${width - 4} ${height - 2} ${width - 19} ${height - 2} H19 Q4 ${height - 2} 4 ${height - 16}Z`} fill={snow} stroke="none" />
        <path d={`M4 ${277 + dy * .6} Q${width * .3} ${245 + dy * .6} ${width * .543} ${272 + dy * .6} T${width - 4} ${267 + dy * .6}`} fill="none" stroke={outline ? '#b2b2a4' : '#cfdce5'} strokeWidth="2" />
        {/* A sleigh pulled by one reindeer; the presents in it are the change. */}
        <g transform={transform('kite')}>
          {([[202, 16, 14], [220, 14, 18], [236, 13, 11]] as const).slice(0, v('kite') + 1).map(([x, w, h], i) =>
            <g key={x} strokeWidth="2.2">
              <rect x={x} y={66 - h} width={w} height={h} fill={fill(bright(i + 1))} />
              <path d={`M${x + w / 2} ${66 - h} V66`} fill="none" stroke={outline ? INK : '#f2d27a'} strokeWidth="2.6" />
            </g>)}
          <path d="M196 64 H252 L256 80 Q256 92 242 92 H212 Q196 92 196 64Z" fill={fill(DOORS[(scene.palette + 1) % 4])} />
          <path d="M202 72 H248" fill="none" stroke={outline ? INK : '#f2d27a'} strokeWidth="2.4" />
          <path d="M210 92 V102 M240 92 V102" fill="none" strokeWidth="2.4" />
          <path d="M190 102 H252 Q264 102 264 90" fill="none" />
          <path d="M254 76 Q268 84 280 74" fill="none" strokeWidth={FINE} />
          <path d="M282 77 l-7 11 M288 79 l-3 12 M301 78 l6 10 M306 75 l10 6" fill="none" strokeWidth="2.6" />
          <path d="M276 69 l-6 -3 l2 6Z" fill={fill('#b98a5e')} strokeWidth="1.8" />
          <ellipse cx="292" cy="72" rx="17" ry="8" fill={fill('#b98a5e')} />
          <Band d="M302 68 Q308 62 312 58" colour={fill('#b98a5e')} width={10} />
          <path d="M309 52 L304 41 M306 46 L300 44 M316 52 L319 41 M318 46 L324 43" fill="none" strokeWidth="2.2" />
          <ellipse cx="316" cy="57" rx="8" ry="6" fill={fill('#b98a5e')} />
          <circle cx="324" cy="58" r="3" fill={fill('#d9574f')} strokeWidth="1.8" />
          <circle cx="316" cy="55" r="1.3" fill={INK} stroke="none" />
        </g>
        {/* A low fence with snow along its top, behind everything on the ground. */}
        <g strokeWidth="2.2" transform={`translate(0 ${lawn})`}>
          <path d={`M5 229 H${width - 5} V238 H5Z`} fill={fill('#d9c3a0')} />
          {Array.from({ length: Math.floor((width - 20) / 31) + 1 }, (_, i) => <g key={i}>
            <path d={`M${i * 31 + 7} 254 V214 H${i * 31 + 19} V254Z`} fill={fill('#e3cfae')} />
            <path d={`M${i * 31 + 5} 215 Q${i * 31 + 13} 206 ${i * 31 + 21} 215Z`} fill={snow} strokeWidth={FINE} />
          </g>)}
        </g>
        {/* The cottage: smoke from the chimney, a lit window and the door. */}
        <g transform={transform('cottage')}>
          <path d="M462 140 V96 H482 V140Z" fill={fill('#c9866a')} />
          <path d="M462 108 H482 M462 120 H482 M472 96 V108 M467 108 V120 M477 120 V132" fill="none" strokeWidth={FINE} />
          <path d="M458 97 Q472 87 486 97 Q479 101 472 99 Q465 101 458 97Z" fill={snow} strokeWidth="2" />
          {v('chimney') === 0 && <g fill={fill('#eceae2')} strokeWidth="2">{[[478, 80, 5], [486, 66, 7], [498, 51, 9]].map(([x, y, r]) => <circle key={y} cx={x} cy={y} r={r} />)}</g>}
          {v('chimney') === 1 && <g strokeWidth="2.2">
            <path d="M463 96 V78 H470 V96 M475 96 V74 H482 V96" fill={fill('#d9574f')} />
            <path d="M471 79 V57 H457 Q451 57 451 62 Q451 67 457 67 H462 V79Z M474 75 V53 H488 Q494 53 494 58 Q494 63 488 63 H483 V75Z" fill={fill('#3f4440')} />
            <path d="M461 79 H472 V85 H461Z M473 75 H484 V81 H473Z" fill={fill(SNOW)} strokeWidth="1.8" />
          </g>}
          <path d="M370 262 V174 H510 V262Z" fill={fill(WALLS[scene.palette])} />
          <path d="M356 178 L400 120 H480 L524 178Z" fill={fill(['#9a6b5b', '#6f7f8f', '#8b6f88', '#7d8a6a'][scene.style])} />
          <path d="M395 127 L401 118 H479 L486 127 Q470 134 455 127 Q440 135 424 127 Q408 134 395 127Z" fill={snow} strokeWidth="2" />
          <path d="M354 178 H526 Q524 186 514 184 Q500 190 488 184 Q472 190 458 184 Q442 190 428 184 Q412 190 398 184 Q384 190 370 184 Q358 187 354 178Z" fill={snow} strokeWidth="2" />
          {scene.decoration !== 2 && <g>
            <path d="M372 190 Q406 202 440 190 Q474 202 508 190" fill="none" strokeWidth={FINE} />
            {[384, 398, 412, 426, 454, 468, 482, 496].map((x, i) => {
              const y = 190 + 12 * Math.sin(((x - 372) % 68) / 68 * Math.PI) * .85;
              return <ellipse key={x} cx={x} cy={y + 3} rx="2.6" ry="3.6" fill={fill(bright(i))} strokeWidth="1.4" />;
            })}
          </g>}
          {[<g key="square"><path d="M458 196 H490 V226 H458Z" fill={fill('#f6dc8a')} /><path d="M474 196 V226 M458 211 H490" fill="none" strokeWidth="2" /></g>,
            <g key="arch"><path d="M459 226 V207 Q459 192 474 192 Q489 192 489 207 V226Z" fill={fill('#f6dc8a')} /><path d="M474 192 V226 M459 211 H489" fill="none" strokeWidth="2" /></g>,
            <g key="round"><circle cx="474" cy="210" r="16" fill={fill('#f6dc8a')} /><path d="M474 194 V226 M458 210 H490" fill="none" strokeWidth="2" /></g>][v('window')]}
          <path d="M452 226 H496 Q494 233 484 231 Q474 235 464 231 Q454 233 452 226Z" fill={snow} strokeWidth="2" />
          <path d="M382 262 V228 Q382 212 400 212 Q418 212 418 228 V262Z" fill={door} />
          <circle cx="412" cy="246" r="2.4" fill={INK} stroke="none" />
          {v('door') === 0 && <g>
            <circle cx="400" cy="230" r="10.5" fill={fill(GREEN)} strokeWidth="2.2" />
            <circle cx="400" cy="230" r="4.5" fill={door} strokeWidth="2" />
            <g fill={fill('#d9574f')} stroke="none">{[[393, 224], [407, 225], [396, 238]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="1.8" />)}</g>
          </g>}
          {v('door') === 1 && <path d={star(5, 11, 4.6, 400, 231)} fill={fill('#f2d27a')} strokeWidth="2" />}
          {v('door') === 2 && <g strokeWidth="2">
            <path d="M391 239 Q392 222 400 221 Q408 222 409 239Z" fill={fill('#f2d27a')} />
            <circle cx="400" cy="241" r="2.6" fill={fill('#f2d27a')} />
            <path d="M400 221 q-7 -6 -8 0 q3 3 8 0 q7 -6 8 0 q-3 3 -8 0" fill={fill('#d9574f')} strokeWidth="1.6" />
          </g>}
          <path d="M392 196 h8 M432 240 h9 M378 210 h6 M440 196 h8" fill="none" strokeWidth={FINE} />
          <path d="M362 262 H518" fill="none" strokeWidth="3" />
        </g>
        {/* A Christmas tree with a star, a bow or nothing on top. */}
        <g transform={transform('tree')}>
          <path d="M92 272 V246 H108 V272Z" fill={fill('#a67c5b')} />
          <path d="M40 252 L100 160 L160 252Z" fill={fill(GREEN)} />
          <path d="M52 204 L100 122 L148 204Z" fill={fill(GREEN)} />
          <path d="M64 156 L100 82 L136 156Z" fill={fill(GREEN)} />
          <path d="M38 252 Q54 244 70 252 Q86 244 100 252 Q114 244 130 252 Q146 244 162 252 Q150 258 130 256 Q100 260 70 256 Q50 258 38 252Z" fill={snow} strokeWidth="2" />
          <path d="M50 204 Q63 197 76 204 Q88 197 100 204 Q112 197 124 204 Q137 197 150 204 Q136 210 100 208 Q64 210 50 204Z" fill={snow} strokeWidth="2" />
          <path d="M62 156 Q72 150 82 156 Q91 150 100 156 Q109 150 118 156 Q128 150 138 156 Q122 162 100 160 Q78 162 62 156Z" fill={snow} strokeWidth="2" />
          <path d="M66 236 Q100 222 134 234 M74 190 Q100 180 124 188 M82 142 Q100 134 116 140" fill="none" stroke={outline ? INK : '#e5b94e'} strokeWidth="2" />
          {[[78, 242], [120, 240], [100, 226], [68, 214], [132, 214], [88, 190], [114, 192], [80, 168], [120, 170], [92, 140], [110, 128], [98, 108]].map(([x, y], i) =>
            <circle key={i} cx={x} cy={y} r="4.6" fill={fill(bright(i))} strokeWidth="2" />)}
          {v('fruit') === 0 && <path d={star(5, 14, 6, 100, 72)} fill={fill('#f2d27a')} strokeWidth="2.2" />}
          {v('fruit') === 1 && <g fill={fill('#d9574f')} strokeWidth="2">
            <path d="M100 80 Q84 64 85 79 Q88 86 100 80Z" /><path d="M100 80 Q116 64 115 79 Q112 86 100 80Z" />
            <path d="M99 81 L93 92 M101 81 L107 92" fill="none" strokeWidth="2.6" />
            <circle cx="100" cy="80" r="3" />
          </g>}
        </g>
        {/* A bird table with one robin, two, or none. */}
        <g transform={transform('birdhouse')}>
          <path d="M232 252 V164 H238 V252Z" fill={fill('#b39373')} />
          <path d="M224 252 Q235 245 246 252" fill={snow} strokeWidth={FINE} />
          <path d="M213 158 V132 M257 158 V132" fill="none" strokeWidth="2.6" />
          <path d="M204 157 H266 V165 H204Z" fill={fill('#c59a6a')} strokeWidth="2.4" />
          <path d="M198 136 L235 108 L272 136Z" fill={fill('#a67c5b')} />
          <path d="M215 123 L235 107 L255 123 Q245 127 235 122 Q225 127 215 123Z" fill={snow} strokeWidth="2" />
          {[1, 2, 0][v('birdhouse')] >= 1 && <g transform="translate(222 157)"><Robin fill={fill} /></g>}
          {[1, 2, 0][v('birdhouse')] >= 2 && <g transform="translate(250 157) scale(-1 1)"><Robin fill={fill} /></g>}
        </g>
        <g transform={transform('flower')}><g transform="translate(66 353)"><Snowman {...art('flower')} accent={bright(2)} /></g></g>
        <g transform={transform('cat')}><g transform="translate(176 351)"><Reindeer {...art('cat')} /></g></g>
        <g transform={transform('can')}><g transform="translate(290 350)">
          <Sledge {...art('can')} colours={[bright(0), bright(1), bright(3)]} />
        </g></g>
        {/* A frozen pond with one, two or three ducks out on the ice. */}
        <g transform={transform('pond')}>
          <path d="M432 302 Q475 282 535 303 Q575 322 547 350 Q520 369 457 358 Q405 350 415 325 Q419 311 432 302Z" fill={fill('#d6e8ef')} />
          <path d="M432 316 q14 -6 26 0 M520 346 q12 -4 22 -12 M444 346 q18 6 34 2" fill="none" stroke={outline ? INK : '#fff'} strokeWidth="2" />
          {[[488, 334], [448, 342], [527, 324]].slice(0, v('duck') + 1).map(([x, y]) => <g key={x} transform={`translate(${x} ${y}) scale(.85)`}>
            <path d="M-4 9 V13 H0 M4 9 V13 H8" fill="none" stroke={outline ? INK : '#d39a52'} strokeWidth="2" />
            <path d="M-14 -2 L-20 -7 L-16 2Z" fill={fill('#f4f1e6')} strokeWidth="2" />
            <ellipse rx="14" ry="9" fill={fill('#f4f1e6')} strokeWidth="2.4" />
            <path d="M-8 0 Q0 5 7 0" fill="none" strokeWidth={FINE} />
            <circle cx="10" cy="-11" r="6.5" fill={fill('#f4f1e6')} strokeWidth="2.4" />
            <path d="M15 -12 L22 -10 L15 -8Z" fill={fill('#e8954f')} strokeWidth="1.6" />
            <circle cx="11" cy="-13" r="1.2" fill={INK} stroke="none" />
          </g>)}
          <g fill={fill(GREEN)} strokeWidth="2"><path d="M552 312 L561 290 L570 312Z" /><path d="M548 330 L561 300 L574 330Z" /></g>
          <path d="M546 330 Q561 322 576 330 Q561 336 546 330Z" fill={snow} strokeWidth={FINE} />
        </g>
        {[[23, 292], [138, 287], [214, 368], [338, 364], [384, 292]].map(([x, y]) => <path key={x} d="M-10 0 Q-4 -7 2 -2 Q6 -6 10 0Z" transform={`translate(${x / 600 * width} ${y / 390 * height})`} fill={snow} strokeWidth={FINE} />)}
      </g>
    </SceneFrame>
  );
}
