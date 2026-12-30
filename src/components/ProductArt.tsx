import type { ReactNode } from 'react';
import type { ProductImage } from '@/types';

/** Simple drawings on a 64 x 64 grid. They keep the demo free of borrowed photos. */
const loaf = (body: string, crust: string) => (
  <><path d="M10 48V28c-4-3-3-12 7-12h30c10 0 11 9 7 12v20z" fill={crust} /><path d="M14 45V27c-3-3-2-7 4-7h28c6 0 7 4 4 7v18z" fill={body} /></>
);
const bowl = (food: ReactNode, colour: string) => (
  <><ellipse cx="32" cy="30" rx="24" ry="9" fill="#fff" />{food}<path d="M8 30h48c0 13-9 21-24 21S8 43 8 30z" fill={colour} /></>
);
const jar = (fill: string, lid: string) => (
  <><rect x="18" y="12" width="28" height="8" rx="2" fill={lid} /><rect x="15" y="20" width="34" height="34" rx="6" fill={fill} /><rect x="15" y="29" width="34" height="14" fill="#fff" /><path d="M21 34h22M21 38h14" stroke={lid} strokeWidth="2" /></>
);
const candle = (x: number, y: number, w: number, fill: string) => (
  <g key={x}><path d={`M${x + w / 2} ${y - 13}c5 6 3 10 0 10s-5-4 0-10z`} fill="#ff9f1c" /><rect x={x} y={y} width={w} height={54 - y} rx="2" fill={fill} /></g>
);
const flower = (x: number, y: number, fill: string, r = 6) => (
  <g key={`${x}-${y}`}><circle cx={x} cy={y} r={r} fill={fill} /><circle cx={x} cy={y} r={r / 2.6} fill="#fff3" stroke="#0002" /></g>
);
const wrapPaper = <path d="M16 30 32 60l16-30z" fill="#c99a66" />;
const stems = <path d="M32 50 20 26m12 24V20m0 30 12-24" stroke="#3f7d3a" strokeWidth="3" fill="none" />;

const drawings: Record<string, ReactNode> = {
  bunny: <><path d="M12 28h40v24a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#d98a3d" /><path d="M16 32h32v20H16z" fill="#f6d9a0" /><ellipse cx="32" cy="28" rx="20" ry="8" fill="#b5531c" /><circle cx="25" cy="25" r="5" fill="#7a3412" /><circle cx="36" cy="27" r="6" fill="#8f3f16" /><rect x="29" y="20" width="7" height="6" rx="2" fill="#f1b84b" /><path d="M41 21c4-7 9-5 8-1s-5 5-8 1z" fill="#3f8f3a" /></>,
  curry: bowl(<><ellipse cx="32" cy="30" rx="20" ry="7" fill="#c65a1a" /><circle cx="24" cy="28" r="5" fill="#8f3f16" /><circle cx="35" cy="30" r="5" fill="#9c4a1b" /><path d="M41 26c2-6 8-5 7-1s-4 4-7 1z" fill="#3f8f3a" /></>, '#2a6f97'),
  plate: <><circle cx="32" cy="34" r="25" fill="#fff" /><circle cx="32" cy="34" r="20" fill="#eef1f0" /><circle cx="25" cy="29" r="9" fill="#fbf3dc" /><path d="M30 38c2-9 17-9 19-1s-19 11-19 1z" fill="#7a3412" /><path d="M16 38c3-4 11-2 12 3s-9 7-12-3z" fill="#2f7a3b" /></>,
  burger: <><path d="M11 29c0-11 10-16 21-16s21 5 21 16z" fill="#d98a3d" /><path d="M9 32c5-3 7 4 12 1s7 3 11 0 7 3 12 0 7 2 11-1v5H9z" fill="#5a9e3a" /><rect x="10" y="37" width="44" height="7" rx="3" fill="#6b3012" /><path d="M11 46h42v3a6 6 0 0 1-6 6H17a6 6 0 0 1-6-6z" fill="#d98a3d" /><path d="M23 20h3m6-2h3m5 5h3" stroke="#fff3d6" strokeWidth="2" strokeLinecap="round" /></>,
  roti: <><rect x="6" y="25" width="52" height="19" rx="9" fill="#e8bd7a" transform="rotate(-14 32 34)" /><circle cx="51" cy="29" r="8" fill="#9c4a1b" /><circle cx="52" cy="28" r="3" fill="#f1b84b" /><path d="M16 40l5 6m5-10 5 7" stroke="#b9803b" strokeWidth="2.5" strokeLinecap="round" /></>,
  samosa: <><path d="M22 14 42 46H6z" fill="#d98a3d" stroke="#a65f1f" strokeWidth="2" strokeLinejoin="round" /><path d="M42 22 60 53H25z" fill="#eaa651" stroke="#a65f1f" strokeWidth="2" strokeLinejoin="round" /><path d="M33 49h19" stroke="#a65f1f" strokeWidth="2" strokeDasharray="3 3" /></>,
  bites: <>{[[20, 25], [38, 21], [48, 37], [30, 41], [14, 42]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="10" fill="#cf8427" /><circle cx={x! - 3} cy={y! - 3} r="2" fill="#4d7d2e" /><circle cx={x! + 4} cy={y! + 2} r="2" fill="#f3c063" /></g>)}</>,
  drink: <><path d="M36 6 32 20" stroke="#a3114f" strokeWidth="3" strokeLinecap="round" /><path d="M17 18h30l-4 38H21z" fill="#fff" /><path d="M18.5 26h27L43 54H21z" fill="#ffab2e" /><circle cx="28" cy="36" r="2" fill="#fff6" /><circle cx="36" cy="44" r="3" fill="#fff6" /></>,
  bottle: <><rect x="27" y="6" width="10" height="7" rx="1.5" fill="#7a3412" /><path d="M28 13h8v7c0 4 7 6 7 13v21a4 4 0 0 1-4 4H25a4 4 0 0 1-4-4V33c0-7 7-9 7-13z" fill="#e6a51d" /><rect x="21" y="35" width="22" height="13" fill="#fff" /><path d="M25 40h14m-14 4h8" stroke="#7a3412" strokeWidth="2" /></>,
  milk: <><path d="M22 14h20v-6H22zM20 24l4-10h16l4 10v30a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4z" fill="#fff" /><rect x="22" y="7" width="20" height="7" rx="2" fill="#1d6fb8" /><path d="M20 32h24v14H20z" fill="#1d6fb8" /><path d="M26 41c3-6 9-6 12 0" stroke="#fff" strokeWidth="3" fill="none" /></>,
  eggs: <><path d="M6 36h52l-4 16H10z" fill="#9b8a7d" />{[16, 32, 48].map((x) => <ellipse key={x} cx={x} cy="30" rx="8" ry="11" fill="#e2ab7b" />)}<path d="M6 36h52l-1 5H7z" fill="#b3a396" /></>,
  sack: <><path d="M15 12h34l-3 7c5 9 6 25 3 37H15c-3-12-2-28 3-37z" fill="#fff" /><path d="M14 30h36v16H14z" fill="#c22f2f" /><path d="M32 33c5 3 5 8 0 10-5-2-5-7 0-10z" fill="#ffd45c" /><path d="M18 19h28" stroke="#b9b3bd" strokeWidth="2" /></>,
  tin: <><rect x="15" y="12" width="34" height="42" rx="3" fill="#aeb8bf" /><rect x="15" y="19" width="34" height="28" fill="#1f7f86" /><circle cx="32" cy="33" r="9" fill="#ffd45c" /><circle cx="29" cy="32" r="3" fill="#c65a1a" /><circle cx="35" cy="35" r="3" fill="#c65a1a" /></>,
  veg: <><path d="M20 28c-6-14 4-20 6-10 2-10 12-6 6 10z" fill="#4c9a3e" /><circle cx="42" cy="26" r="10" fill="#d9402f" /><path d="M42 17l5-3m-5 3-5-3" stroke="#3f7d3a" strokeWidth="3" /><path d="M16 22l6 18" stroke="#f08a24" strokeWidth="9" strokeLinecap="round" /><path d="M7 34h50l-4 22H11z" fill="#c08a4e" /><path d="M8 41h48M10 49h44" stroke="#8d5f2d" strokeWidth="2" /></>,
  herbs: <><circle cx="21" cy="41" r="12" fill="#d9402f" /><path d="M21 30l5-4m-5 4-5-4" stroke="#3f7d3a" strokeWidth="3" /><path d="M40 56c10-6 12-15 10-22" stroke="#d9402f" strokeWidth="6" strokeLinecap="round" fill="none" /><path d="M36 36c-6-14 0-22 5-22 9 0 13 10 5 17" fill="#4c9a3e" /><path d="M40 38V20" stroke="#2c6b2b" strokeWidth="2" /></>,
  pineapple: <><path d="M32 25C20 16 22 8 22 8s6 2 8 7c0-8 2-11 2-11s2 3 2 11c2-5 8-7 8-7s2 8-10 17z" fill="#4c9a3e" /><ellipse cx="32" cy="41" rx="14" ry="18" fill="#f2b01e" /><path d="M20 34l20 22M18 44l12 13M28 24l18 20M44 34 24 56M46 44 34 58M36 24 18 42" stroke="#c27c0e" strokeWidth="1.8" /></>,
  banana: <><path d="M14 14c-2 26 14 40 38 34 2-1 1-5-2-5-16 0-26-10-28-30z" fill="#ffd23f" /><path d="M22 12c2 20 14 28 32 28" stroke="#d9a514" strokeWidth="2.5" fill="none" /><path d="M13 9h9v6h-8z" fill="#7a5a1c" /></>,
  steak: <><path d="M12 24c4-14 26-14 36-6 12 9 6 30-10 32-8 1-9-6-15-9-8-3-14-7-11-17z" fill="#f6e0d6" /><path d="M17 25c4-10 21-10 28-4 9 8 4 23-7 24-6 0-7-6-13-9-6-2-10-5-8-11z" fill="#bd2f36" /><circle cx="27" cy="26" r="4" fill="#f6e0d6" /><path d="M36 24c4 3 5 8 3 13" stroke="#e98c8c" strokeWidth="2.5" fill="none" strokeLinecap="round" /></>,
  wors: <path d="M32 32c0-5 8-4 8 2 0 8-16 9-16-2 0-15 26-14 26 3 0 21-37 21-37-3C13 10 36 7 45 13" fill="none" stroke="#a63c2b" strokeWidth="6.5" strokeLinecap="round" />,
  chicken: <><path d="M40 40l9 9" stroke="#fff" strokeWidth="6" strokeLinecap="round" /><circle cx="52" cy="48" r="4" fill="#fff" /><circle cx="48" cy="53" r="4" fill="#fff" /><path d="M14 14c12-8 32 2 32 18 0 8-5 12-11 12-16 0-32-18-21-30z" fill="#c9701f" /><path d="M20 20c4-3 10-2 14 2" stroke="#f3b566" strokeWidth="3" fill="none" strokeLinecap="round" /></>,
  mince: <><path d="M8 32h48l-4 20H12z" fill="#fff" /><path d="M10 34c0-8 5-8 7-12 4-6 9 0 13-4 5-4 7 3 13 3 6 1 6 7 11 13z" fill="#c2474c" /><path d="M20 28c3-3 6 2 9-1s6 1 9-1" stroke="#e98c8c" strokeWidth="2.5" fill="none" strokeLinecap="round" /></>,
  biltong: <><path d="M12 16l20-4 6 7-22 8z" fill="#5d2418" /><path d="M22 32l28-7 3 8-26 9z" fill="#74301f" /><path d="M10 44l26-3 4 9-26 5z" fill="#5d2418" /><path d="M17 20l14-4m-3 20 19-5M16 49l18-3" stroke="#b46a50" strokeWidth="2" /></>,
  loaf: <>{loaf('#eebd76', '#b9702a')}<path d="M22 26l6 8m4-8 6 8" stroke="#b9702a" strokeWidth="2.5" strokeLinecap="round" /></>,
  pie: <><path d="M8 34c2-14 46-14 48 0z" fill="#e0a04c" /><path d="M8 34h48l-6 16H14z" fill="#b9702a" /><path d="M26 27l-2-4m9 3v-4m7 5 2-4" stroke="#8d4f18" strokeWidth="2.5" strokeLinecap="round" /><path d="M8 34h48" stroke="#f3c983" strokeWidth="4" strokeDasharray="4 3" /></>,
  tart: <><ellipse cx="32" cy="38" rx="27" ry="14" fill="#c98a45" /><ellipse cx="32" cy="34" rx="25" ry="12" fill="#fff4d2" />{[[22, 32], [30, 29], [38, 33], [33, 38], [44, 36], [25, 38], [40, 28]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" fill="#9c5a22" />)}</>,
  croissant: <><path d="M8 44c0-20 14-28 24-28s24 8 24 28c-6 4-10 0-11-6-2-7-8-9-13-9s-11 2-13 9c-1 6-5 10-11 6z" fill="#dd9640" /><path d="M20 22l4 10m16-10-4 10M12 34l7 5m33-5-7 5" stroke="#a9641d" strokeWidth="2.5" strokeLinecap="round" /></>,
  bulb: <><path d="M32 7c12 0 18 9 18 17 0 9-8 12-9 20H23c-1-8-9-11-9-20 0-8 6-17 18-17z" fill="#ffd95c" /><path d="M26 27l6 5 6-5" stroke="#c98a12" strokeWidth="2.5" fill="none" /><path d="M24 47h16M25 52h14M29 57h6" stroke="#7d8790" strokeWidth="3.5" strokeLinecap="round" /></>,
  cord: <><path d="M10 14c30-8 40 12 20 16S8 40 24 44" stroke="#2b3940" strokeWidth="4" fill="none" /><rect x="20" y="36" width="38" height="18" rx="4" fill="#fff" stroke="#2b3940" strokeWidth="2" />{[29, 39, 49].map((x) => <g key={x} fill="#2b3940"><circle cx={x} cy="42" r="1.8" /><circle cx={x - 2.5} cy="47" r="1.8" /><circle cx={x + 2.5} cy="47" r="1.8" /></g>)}</>,
  hammer: <><path d="M29 24h8l2 32a5 5 0 0 1-12 0z" fill="#d9402f" /><path d="M14 12h28c5 0 8 3 10 8l-9-1v5H22v-3h-8z" fill="#66737c" /></>,
  paint: <><path d="M14 22c0-20 36-20 36 0" stroke="#7d8790" strokeWidth="3" fill="none" /><path d="M12 22h40v30a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill="#a9b7c0" /><ellipse cx="32" cy="22" rx="20" ry="5" fill="#fff" /><path d="M18 24v12a3 3 0 0 0 6 0V26z" fill="#fff" /><rect x="28" y="34" width="20" height="13" fill="#1d6fb8" /></>,
  notebook: <><rect x="15" y="8" width="36" height="48" rx="3" fill="#4b3b8f" /><path d="M15 11a3 3 0 0 1 3-3h4v48h-4a3 3 0 0 1-3-3z" fill="#2f2466" /><rect x="28" y="17" width="17" height="11" rx="1" fill="#fff" /><path d="M44 8v18l-3-3-3 3V8z" fill="#ffc531" transform="translate(3 30)" /></>,
  pens: <>{['#d9402f', '#1d6fb8', '#3f8f3a', '#ffb01f', '#7d3fa0'].map((c, i) => <g key={c} transform={`translate(${10 + i * 10} 0)`}><path d="M0 18h7v30l-3.5 8L0 48z" fill={c} /><rect y="9" width="7" height="12" rx="2" fill="#26152b" /></g>)}</>,
  card: <><path d="M12 14h40v38H12z" fill="#fff" /><path d="M12 14h7v38h-7z" fill="#f2c4d5" /><path d="M35 44c-14-9-9-18-4-17 3 0 4 3 4 3s1-3 4-3c5-1 10 8-4 17z" fill="#d6336c" /></>,
  gift: <><rect x="10" y="26" width="44" height="30" rx="2" fill="#d6336c" /><rect x="7" y="20" width="50" height="10" rx="2" fill="#a3114f" /><path d="M28 20h8v36h-8z" fill="#ffc531" /><path d="M32 20c-16-2-14-14-6-12 4 1 6 7 6 12 0-5 2-11 6-12 8-2 10 10-6 12z" fill="none" stroke="#ffc531" strokeWidth="3.5" /></>,
  plaster: <g transform="rotate(-35 32 32)"><rect x="6" y="22" width="52" height="20" rx="10" fill="#e9a878" /><rect x="22" y="22" width="20" height="20" fill="#fbdcc0" />{[28, 36].flatMap((x) => [28, 36].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="1.6" fill="#c98355" />))}</g>,
  tube: <><path d="M18 8h28l-4 38H22z" fill="#ff9f1c" /><rect x="18" y="6" width="28" height="5" fill="#d97f0a" /><rect x="24" y="46" width="16" height="11" rx="2" fill="#fff" /><circle cx="32" cy="27" r="7" fill="#fff3c4" /><path d="M32 16v-1m0 24v-1m11-11h1m-24 0h1" stroke="#fff3c4" strokeWidth="3" strokeLinecap="round" /></>,
  jar: jar('#f0a83a', '#7a3412'),
  thermometer: <g transform="rotate(40 32 32)"><rect x="26" y="4" width="12" height="42" rx="6" fill="#fff" /><rect x="29" y="12" width="6" height="14" rx="1" fill="#a7d8c9" /><path d="M29 46h6l-1 13h-4z" fill="#8a97a0" /><circle cx="32" cy="34" r="2.5" fill="#0f766e" /></g>,
  pack: <><path d="M10 18c0-4 44-4 44 0v36H10z" fill="#5d84d6" /><path d="M10 18c0-4 44-4 44 0l-8 5H18z" fill="#83a4e8" /><path d="M22 32h20c0 12-5 16-10 16s-10-4-10-16z" fill="#fff" /></>,
  bouquet: <>{stems}{wrapPaper}{flower(20, 24, '#e85d8f', 8)}{flower(44, 24, '#ffb01f', 8)}{flower(32, 15, '#8d5bc0', 8)}{flower(32, 29, '#f4f0ff', 7)}<path d="M25 47h14" stroke="#a3114f" strokeWidth="3" /></>,
  roses: <>{stems}{wrapPaper}{[[18, 22], [29, 14], [42, 17], [47, 27], [24, 31], [36, 27]].map(([x, y]) => flower(x!, y!, '#c4172c', 7))}<path d="M25 47h14" stroke="#fff" strokeWidth="3" /></>,
  protea: <><path d="M32 60V38" stroke="#4d7d2e" strokeWidth="4" /><path d="M32 52c-12 0-14-8-14-8s12-2 14 8zm0 2c12 0 14-8 14-8s-12-2-14 8z" fill="#4c9a3e" />{[-50, -25, 0, 25, 50].map((a) => <path key={a} d="M32 42c-7-12-5-26 0-34 5 8 7 22 0 34z" fill={a % 50 ? '#d65c8d' : '#e98bae'} transform={`rotate(${a} 32 42)`} />)}<ellipse cx="32" cy="34" rx="8" ry="9" fill="#f8d9e3" /></>,
  plant: <><path d="M32 42C14 40 10 24 12 16c12 2 20 12 20 26zm0 0c18-2 22-18 20-26-12 2-20 12-20 26z" fill="#3f8f3a" /><path d="M32 42c-8-12-6-26 0-34 6 8 8 22 0 34z" fill="#5fb04f" /><path d="M38 20c-2-8 4-12 8-14 2 8-2 14-8 14z" fill="#fff" /><path d="M18 40h28l-4 18H22z" fill="#fff" /><path d="M17 38h30v6H17z" fill="#d8dfe3" /></>,
  candle: <><path d="M32 8c6 7 4 12 0 12s-6-5 0-12z" fill="#ff9f1c" /><rect x="15" y="22" width="34" height="34" rx="4" fill="#f3dfb4" /><rect x="15" y="22" width="34" height="8" rx="3" fill="#dcbf82" /><rect x="21" y="35" width="22" height="13" fill="#c9d36a" /><path d="M25 40h14m-11 4h8" stroke="#59611b" strokeWidth="1.8" /></>,
  candles: <>{candle(12, 26, 9, '#fff')}{candle(27, 20, 9, '#fff')}{candle(42, 30, 9, '#fff')}<path d="M8 54h48" stroke="#8a7f73" strokeWidth="4" strokeLinecap="round" /></>,
  soap: <><rect x="9" y="26" width="46" height="24" rx="9" fill="#b9583a" /><rect x="15" y="31" width="34" height="13" rx="5" fill="#cf7354" /><circle cx="18" cy="18" r="5" fill="#fff" /><circle cx="29" cy="14" r="3.5" fill="#fff" /><circle cx="43" cy="19" r="4" fill="#fff" /></>,
  wrap: <><rect x="10" y="12" width="30" height="36" rx="2" fill="#f2b01e" transform="rotate(-8 25 30)" /><rect x="22" y="16" width="30" height="36" rx="2" fill="#6a9a48" transform="rotate(7 37 34)" />{[[31, 28], [41, 32], [34, 41]].map(([x, y]) => <path key={x} d={`M${x} ${y! - 4}l4 2v4l-4 2-4-2v-4z`} fill="#d5e8bd" />)}</>,
  basket: <><path d="M16 28c4-22 28-22 32 0" stroke="#7a4a1c" strokeWidth="3.5" fill="none" /><path d="M8 28h48l-5 26H13z" fill="#c08a4e" /><path d="M10 37h44M12 46h40M24 28l2 26m14-26-2 26" stroke="#8d5f2d" strokeWidth="2" /></>,
};

/** Drawings merchants can pick from when a product has no photo. */
export const artNames = Object.keys(drawings);

export function Art({ name, className }: { name: string; className?: string }) {
  return <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>{drawings[name] ?? drawings.basket}</svg>;
}

export function ProductImageView({ image, name, className = '' }: { image: ProductImage; name: string; className?: string }) {
  return (
    <div className={`grid shrink-0 place-items-center overflow-hidden ${className}`} style={{ background: image.tint }}>
      {image.photo ? <img src={image.photo} alt={name} className="size-full object-cover" /> : <Art name={image.art} className="size-[88%]" />}
    </div>
  );
}
