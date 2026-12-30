import { Link } from 'react-router-dom';
import { brand } from '@/config/brand';

export function Logo({ light = false, to = '/' }: { light?: boolean; to?: string }) {
  return (
    <Link to={to} className="inline-flex min-h-11 items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
        <path d="M3 30V13h4V8h4V3h10v5h4v5h4v17z" fill={light ? '#fff' : '#a3114f'} />
        <path d="M12 30V18a4 4 0 0 1 8 0v12z" fill="#ffc531" />
      </svg>
      {brand.name}
    </Link>
  );
}
