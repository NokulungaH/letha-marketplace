import type { StorefrontStyle } from '@/types';
import { Art } from './ProductArt';

/** Rooflines borrowed from Durban's Art Deco shops. */
const parapets: Record<StorefrontStyle['parapet'], string> = {
  step: 'M10 200V54h50V38h40V22h120v16h40v16h50v146z',
  curve: 'M10 200V54h60c20 0 30-34 90-34s70 34 90 34h60v146z',
  peak: 'M10 200V52h70l80-34 80 34h70v148z',
  fin: 'M10 200V46h126V14h10v-6h28v6h10v32h126v154z',
  flat: 'M10 200V34h10v-6h280v6h10v166z',
};

interface Props {
  name: string;
  style: StorefrontStyle;
  goods: string[];
  className?: string;
}

/** Decorative. The shop's name is always repeated as real text next to it. */
export function Shopfront({ name, style, goods, className }: Props) {
  const size = Math.min(23, 370 / name.length);
  const scallops = Array.from({ length: 14 }, (_, i) => i);
  return (
    <svg viewBox="0 0 320 200" aria-hidden="true" className={className}>
      <path d={parapets[style.parapet]} fill={style.wall} />
      <path d={parapets[style.parapet]} fill="none" stroke="#26152b" strokeOpacity=".14" strokeWidth="2" />
      <text x="160" y="76" textAnchor="middle" fontSize={size} fontWeight="800" fill="#26152b" fontFamily="Gabarito Variable, sans-serif">{name}</text>
      <rect x="28" y="106" width="182" height="78" rx="2" fill="#ffe9b0" />
      <rect x="28" y="106" width="182" height="78" rx="2" fill="none" stroke={style.awning} strokeWidth="4" />
      {goods.slice(0, 3).map((art, i) => (
        <svg key={`${art}${i}`} x={36 + i * 57} y="124" width="52" height="56"><Art name={art} /></svg>
      ))}
      <rect x="226" y="106" width="60" height="94" fill={style.awning} />
      <rect x="234" y="114" width="44" height="50" fill="#fffdf7" fillOpacity=".85" />
      <circle cx="276" cy="174" r="3" fill="#ffc531" />
      {scallops.map((i) => (
        <path key={i} d={`M${20 + i * 20} 92h20v22a10 9 0 0 1-20 0z`} fill={i % 2 ? '#fffdf7' : style.awning} stroke="#26152b" strokeOpacity=".08" />
      ))}
      <rect x="0" y="196" width="320" height="4" fill="#26152b" fillOpacity=".25" />
    </svg>
  );
}
