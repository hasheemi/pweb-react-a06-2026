import { CheckCircle2, Undo2, X } from 'lucide-react';
import { useEffect } from 'react';
import { cn } from '../../utils/cn';

export type ToastTone = 'default' | 'success' | 'danger';

const TONE_STYLES: Record<ToastTone, string> = {
  default: 'border-slate-700 bg-slate-900',
  success: 'border-emerald-700 bg-slate-900',
  danger: 'border-rose-700 bg-slate-900',
};

export interface ToastProps {
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  onClose?: () => void;
  secondsLeft?: number;
  autoCloseMs?: number;
  tone?: ToastTone;
}

export function Toast({
  message,
  actionLabel,
  onAction,
  onClose,
  autoCloseMs,
  tone = 'default',
}: ToastProps) {
  useEffect(() => {
    if (!autoCloseMs || !onClose) return;
    const timer = window.setTimeout(onClose, autoCloseMs);
    return () => window.clearTimeout(timer);
  }, [autoCloseMs, onClose]);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'fixed bottom-4 right-4 z-[70] flex w-[calc(100%-2rem)] max-w-sm items-center gap-3 rounded-xl border px-4 py-3 text-sm text-white shadow-2xl animate-toast-in sm:bottom-6 sm:right-6',
        TONE_STYLES[tone],
      )}
    >
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10">
        {tone === 'success' ? (
          <CheckCircle2 className="size-4 text-emerald-400" />
        ) : (
          <Undo2 className="size-4 text-orange-400" />
        )}
      </span>

      <p className="min-w-0 flex-1 leading-snug">{message}</p>

      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="shrink-0 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-orange-600"
        >
          {actionLabel}
        </button>
      ) : null}

      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className="shrink-0 rounded-md p-1 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  );
}
