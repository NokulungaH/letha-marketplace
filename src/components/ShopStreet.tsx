import { ArrowLeft, ArrowRight } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';

/** A sideways row of shops. Swipe on touch screens, or use the arrows with a mouse or keyboard. */
export function ShopStreet({ intro, children }: { intro: ReactNode; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = () => {
    const el = row.current;
    if (el) setEdges({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
  };
  useEffect(() => {
    const observer = new ResizeObserver(measure);
    if (row.current) observer.observe(row.current);
    return () => observer.disconnect();
  }, []);

  const move = (direction: 1 | -1) => {
    const el = row.current;
    // Most of a screenful, so one shop stays in view as a reference point.
    if (el) el.scrollBy({ left: direction * Math.max(256, el.clientWidth * 0.75) });
  };
  const arrow = 'grid size-12 place-items-center rounded-lg bg-ink text-white hover:bg-brand disabled:opacity-30 disabled:hover:bg-ink';

  return (
    <>
      <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4 pt-8 md:pt-12">
        <div>{intro}</div>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous shops" disabled={edges.start} onClick={() => move(-1)} className={arrow}><ArrowLeft className="size-5" /></button>
          <button type="button" aria-label="More shops" disabled={edges.end} onClick={() => move(1)} className={arrow}><ArrowRight className="size-5" /></button>
        </div>
      </div>
      <ul ref={row} onScroll={measure} aria-label="Shops on the street" className="no-scrollbar mt-6 flex items-end gap-1 overflow-x-auto scroll-smooth px-4 pt-2 md:mt-10 md:px-[max(1rem,calc((100vw-80rem)/2+1rem))]">
        {children}
      </ul>
    </>
  );
}
