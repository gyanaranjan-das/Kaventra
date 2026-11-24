import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Button Component
export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  className,
  variant = 'primary',
  size = 'md',
  children,
  ...props
}) => {
  const base = 'inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
  const variants = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500 shadow-sm',
    secondary: 'bg-slate-800 text-slate-100 hover:bg-slate-700 focus:ring-slate-500 border border-slate-700',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500',
    ghost: 'text-slate-300 hover:text-white hover:bg-slate-800/60',
    outline: 'border border-slate-600 text-slate-200 hover:bg-slate-800',
  };
  const sizes = {
    sm: 'text-xs px-2.5 py-1.5 h-8',
    md: 'text-sm px-4 py-2 h-10',
    lg: 'text-base px-5 py-2.5 h-12',
  };

  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
};

// Status Badge Component
export interface BadgeProps {
  status: 'ACTIVE' | 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'ARCHIVED';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ status, className }) => {
  const colors: Record<string, string> = {
    ACTIVE: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    PENDING: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    IN_REVIEW: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    APPROVED: 'bg-teal-500/10 text-teal-300 border-teal-500/20',
    REJECTED: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    ARCHIVED: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
  };

  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border', colors[status] || colors.ARCHIVED, className)}>
      {status.replace('_', ' ')}
    </span>
  );
};

// Persistent Platform Support Mode Indicator Banner
export interface SupportBannerProps {
  grantId: string;
  reason: string;
  expiresAt: string;
  onRevoke?: () => void;
}

export const SupportModeBanner: React.FC<SupportBannerProps> = ({
  grantId,
  reason,
  expiresAt,
  onRevoke,
}) => {
  return (
    <div className="w-full bg-amber-500 text-slate-950 px-4 py-2 flex items-center justify-between text-sm font-semibold shadow-md sticky top-0 z-50 animate-pulse">
      <div className="flex items-center gap-3">
        <span className="bg-slate-950 text-amber-400 px-2 py-0.5 rounded text-xs tracking-wider uppercase font-bold">
          SUPPORT ACCESS ACTIVE
        </span>
        <span>
          Grant: <code className="bg-amber-600/30 px-1 py-0.5 rounded text-xs">{grantId}</code> &mdash; {reason} (Expires: {new Date(expiresAt).toLocaleTimeString()})
        </span>
      </div>
      {onRevoke && (
        <button
          onClick={onRevoke}
          className="bg-slate-950 text-white hover:bg-slate-800 text-xs px-3 py-1 rounded transition-colors"
        >
          Revoke Access Now
        </button>
      )}
    </div>
  );
};

// Card Wrapper
export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => {
  return (
    <div className={cn('bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm text-slate-100', className)} {...props}>
      {children}
    </div>
  );
};
