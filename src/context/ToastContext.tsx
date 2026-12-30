import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

type Tone = 'success' | 'error';
interface Toast { id: number; message: string; tone: Tone }

const ToastContext = createContext<{ notify(message: string, tone?: Tone): void } | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const counter = useRef(0);
  const layer = useRef<HTMLDivElement>(null);

  // A popover opened last sits above everything, including an open dialog and its backdrop.
  useEffect(() => {
    const element = layer.current;
    if (!element?.showPopover) return;
    if (element.matches(':popover-open')) element.hidePopover();
    if (toasts.length) element.showPopover();
  }, [toasts]);

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const notify = useCallback(
    (message: string, tone: Tone = 'success') => {
      const id = ++counter.current;
      setToasts((list) => [...list.slice(-1), { id, message, tone }]);
      setTimeout(() => dismiss(id), tone === 'error' ? 8000 : 4000);
    },
    [dismiss],
  );
  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext value={value}>
      {children}
      <div ref={layer} popover="manual" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 top-auto z-50 m-0 flex w-full max-w-none flex-col overflow-visible border-0 bg-transparent items-center gap-2 px-4 md:bottom-6">
        {toasts.map((toast) => (
          <div key={toast.id} data-testid="toast" className="pointer-events-auto flex max-w-md items-center gap-3 rounded-lg bg-ink py-2 pl-4 pr-2 text-sm text-white shadow-lg">
            {toast.tone === 'error' ? <CircleAlert className="size-5 shrink-0 text-marigold" /> : <CircleCheck className="size-5 shrink-0 text-marigold" />}
            <span>{toast.message}</span>
            <button type="button" onClick={() => dismiss(toast.id)} aria-label="Dismiss message" className="grid size-9 shrink-0 place-items-center rounded hover:bg-white/15">
              <X className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext>
  );
}

export function useToast() {
  const value = useContext(ToastContext);
  if (!value) throw new Error('useToast must be used inside ToastProvider');
  return value;
}
