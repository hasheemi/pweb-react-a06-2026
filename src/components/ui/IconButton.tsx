import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '../../utils/cn';

export type IconButtonVariant = 'default' | 'danger' | 'accent' | 'success';

const VARIANTS: Record<IconButtonVariant, string> = {
  default: 'bg-white text-slate-500 ring-1 ring-slate-200 hover:bg-slate-100 hover:text-slate-800',
  danger: 'bg-white text-red-500 ring-1 ring-red-200 hover:bg-red-50 hover:text-red-700',
  accent: 'bg-orange-50 text-orange-600 ring-1 ring-orange-200 hover:bg-orange-100',
  success: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200 hover:bg-emerald-100',
};

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: IconButtonVariant;
  children: ReactNode;
}

export function IconButton({
  label,
  variant = 'default',
  className,
  children,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'inline-grid size-9 shrink-0 place-items-center rounded-full transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-500',
        'disabled:pointer-events-none disabled:opacity-40',
        VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
