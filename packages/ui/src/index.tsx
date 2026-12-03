import React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ============================================================================
// LAYER 2: PRIMITIVE COMPONENTS (TVQ-DS-001 Section 10)
// ============================================================================

// 1. Button Component (Section 10.1)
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
  const base = 'inline-flex items-center justify-center font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-[#345CF5] focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer';
  const variants = {
    primary: 'bg-[#345CF5] text-white hover:bg-[#2949D5] active:bg-[#1E3BB8] shadow-sm',
    secondary: 'bg-white text-[#202522] hover:bg-[#F1F3F0] active:bg-[#EEF0EC] border border-[#D7DDD7] shadow-xs',
    danger: 'bg-[#C43D42] text-white hover:bg-[#A83236] active:bg-[#8D282C] shadow-sm',
    ghost: 'text-[#202522] hover:bg-[#F1F3F0] hover:text-[#202522]',
    outline: 'border border-[#D7DDD7] text-[#202522] hover:bg-[#F1F3F0] active:bg-[#EEF0EC]',
  };
  const sizes = {
    sm: 'text-xs px-2.5 py-1.5 h-8 gap-1.5',
    md: 'text-sm px-4 py-2 h-10 gap-2',
    lg: 'text-base px-5 py-2.5 h-12 gap-2.5',
  };

  return (
    <button className={cn(base, variants[variant], sizes[size], className)} {...props}>
      {children}
    </button>
  );
};

// 2. Form Input Controls (Section 10.2)
export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, id, ...props }, ref) => {
    return (
      <div className="w-full space-y-1.5 text-left">
        {label && (
          <label htmlFor={id} className="block text-xs font-semibold text-[#59615C]">
            {label}
          </label>
        )}
        <input
          id={id}
          ref={ref}
          className={cn(
            'w-full h-10 px-3 py-2 text-sm text-[#202522] bg-white border border-[#D7DDD7] rounded-lg placeholder:text-[#7C857E]',
            'focus:outline-none focus:ring-2 focus:ring-[#345CF5] focus:border-transparent transition-colors',
            'disabled:bg-[#EEF0EC] disabled:cursor-not-allowed',
            error && 'border-[#C43D42] focus:ring-[#C43D42]',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-[#C43D42] font-medium">{error}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';

// 3. Status Badge Component (Section 10.7)
export interface BadgeProps {
  status: 'ACTIVE' | 'PENDING' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'ARCHIVED';
  className?: string;
  children?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ status, className, children }) => {
  const styles: Record<string, string> = {
    ACTIVE: 'bg-[#E8F5E9] text-[#1F8754] border-[#C8E6C9]',
    APPROVED: 'bg-[#E8F5E9] text-[#1F8754] border-[#C8E6C9]',
    PENDING: 'bg-[#FFF8E1] text-[#A56A12] border-[#FFE082]',
    IN_REVIEW: 'bg-[#E9EDFF] text-[#2446C9] border-[#C2D0FF]',
    REJECTED: 'bg-[#FFEBEE] text-[#C43D42] border-[#FFCDD2]',
    ARCHIVED: 'bg-[#F1F3F0] text-[#59615C] border-[#D7DDD7]',
  };

  const label = children || status.replace('_', ' ');

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-colors',
        styles[status] || styles.ARCHIVED,
        className
      )}
    >
      {label}
    </span>
  );
};

// 4. Card & Content Panel (Section 10.4)
export const Card: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => {
  return (
    <div
      className={cn(
        'bg-white border border-[#E7EAE6] rounded-xl p-5 shadow-xs text-[#202522] transition-shadow hover:shadow-sm',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

// 4.1 Skeleton Loader Primitive (TVQ-APP-001 Section 12)
export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className, ...props }) => {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-[#EEF0EC]', className)}
      {...props}
    />
  );
};

// ============================================================================
// LAYER 3: COMPOSITE COMPONENTS (TVQ-DS-001 Section 10 & 11)
// ============================================================================

// 5. Persistent Platform Support Mode Indicator Banner (Section 10.8 & 11.6)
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
    <div className="w-full bg-[#FFF8E1] border-b border-[#FFE082] text-[#A56A12] px-4 py-2.5 flex items-center justify-between text-sm font-semibold shadow-xs sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <span className="bg-[#A56A12] text-white px-2 py-0.5 rounded text-xs tracking-wider uppercase font-bold">
          SUPPORT ACCESS ACTIVE
        </span>
        <span className="text-[#202522] font-medium">
          Grant: <code className="bg-[#FFE082]/40 text-[#202522] px-1.5 py-0.5 rounded text-xs font-mono">{grantId}</code> &mdash; {reason} (Expires: {new Date(expiresAt).toLocaleTimeString()})
        </span>
      </div>
      {onRevoke && (
        <button
          onClick={onRevoke}
          className="bg-[#C43D42] text-white hover:bg-[#A83236] text-xs px-3 py-1 rounded-md transition-colors cursor-pointer font-medium"
        >
          Revoke Access Now
        </button>
      )}
    </div>
  );
};

// 6. Dialog Modal Shell (Section 10.6)
export interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  className,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[rgba(24,30,26,0.32)] backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className={cn(
          'w-full max-w-lg bg-white border border-[#D7DDD7] rounded-2xl p-6 shadow-xl text-[#202522] space-y-4 animate-in zoom-in-95 duration-150',
          className
        )}
      >
        <div className="flex items-start justify-between border-b border-[#E7EAE6] pb-3">
          <div>
            <h3 className="text-lg font-bold text-[#202522] tracking-tight">{title}</h3>
            {description && <p className="text-xs text-[#59615C] mt-0.5">{description}</p>}
          </div>
          <button
            onClick={onClose}
            className="text-[#7C857E] hover:text-[#202522] hover:bg-[#F1F3F0] rounded-lg p-1 text-sm font-semibold cursor-pointer"
          >
            ✕
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};

// ============================================================================
// LAYER 4: AUTHORIZATION & PERMISSION PRESENTATION (TVQ-FE-007 Section 6 & 19)
// ============================================================================

export type ActionAvailability =
  | 'available'
  | 'denied'
  | 'read_only'
  | 'entitlement_restricted'
  | 'pending';

export interface ActionPresentation {
  availability: ActionAvailability;
  reason?: 'permission' | 'entitlement' | 'state' | 'loading';
}

export interface PermissionGateProps {
  allowed: boolean;
  fallback?: React.ReactNode;
  children: React.ReactNode;
  renderDisabled?: boolean;
  disabledReason?: string;
  className?: string;
}

export const PermissionGate: React.FC<PermissionGateProps> = ({
  allowed,
  fallback = null,
  children,
  renderDisabled = false,
  disabledReason = 'Action unavailable by permission policy',
  className = '',
}) => {
  if (allowed) {
    return <>{children}</>;
  }

  if (renderDisabled) {
    return (
      <div className={`relative group ${className || 'inline-block'}`} title={disabledReason}>
        <div className="opacity-50 pointer-events-none cursor-not-allowed select-none">
          {children}
        </div>
        <div className="hidden group-hover:block absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 px-2.5 py-1 bg-[#202522] text-white text-[11px] rounded shadow-lg whitespace-nowrap z-50 pointer-events-none">
          {disabledReason}
        </div>
      </div>
    );
  }

  return <>{fallback}</>;
};

export interface AccessDeniedNoticeProps {
  title?: string;
  message?: string;
  code?: string;
  onRetry?: () => void;
  className?: string;
}

export const AccessDeniedNotice: React.FC<AccessDeniedNoticeProps> = ({
  title = 'Access Denied',
  message = 'You do not have the required permissions or contextual grant to access this resource.',
  code = 'AUTHZ_ACCESS_DENIED',
  onRetry,
  className,
}) => {
  return (
    <div
      className={cn(
        'p-6 bg-white border border-[#FFCDD2] rounded-xl shadow-xs text-left space-y-3',
        className
      )}
    >
      <div className="flex items-center gap-2.5 text-[#C43D42]">
        <span className="w-5 h-5 flex items-center justify-center rounded-full bg-[#FFEBEE] text-xs font-bold">
          !
        </span>
        <h4 className="text-sm font-bold tracking-tight">{title}</h4>
      </div>
      <p className="text-xs text-[#59615C] leading-relaxed">{message}</p>
      <div className="flex items-center justify-between pt-2 border-t border-[#F1F3F0]">
        <code className="text-[10px] font-mono text-[#7C857E] bg-[#F1F3F0] px-1.5 py-0.5 rounded">
          {code}
        </code>
        {onRetry && (
          <button
            onClick={onRetry}
            className="text-xs font-semibold text-[#345CF5] hover:underline cursor-pointer"
          >
            Recheck Permissions
          </button>
        )}
      </div>
    </div>
  );
};

// 7. RFC 7807 Problem Details Error View (TVQ-APP-001 Section 14)
export interface ErrorViewProps {
  title?: string;
  detail?: string;
  status?: number | string;
  instance?: string;
  onReset?: () => void;
  className?: string;
}

export const ErrorView: React.FC<ErrorViewProps> = ({
  title = 'An unexpected error occurred',
  detail = 'We encountered an issue processing your request. Please try again or contact support if the issue persists.',
  status = 500,
  instance,
  onReset,
  className,
}) => {
  return (
    <div className={cn('min-h-[50vh] flex items-center justify-center p-6', className)}>
      <div className="max-w-md w-full bg-white border border-[#E7EAE6] rounded-2xl p-6 shadow-sm text-center space-y-4">
        <div className="w-12 h-12 mx-auto rounded-full bg-[#FFEBEE] text-[#C43D42] flex items-center justify-center font-bold text-xl">
          !
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-bold text-[#202522] tracking-tight">{title}</h2>
          <p className="text-xs text-[#59615C] leading-relaxed">{detail}</p>
        </div>
        {instance && (
          <div className="text-[10px] font-mono text-[#7C857E] bg-[#F1F3F0] py-1 px-2 rounded inline-block">
            Trace: {instance}
          </div>
        )}
        <div className="pt-2 flex items-center justify-center gap-3">
          {onReset && (
            <Button variant="primary" size="sm" onClick={onReset}>
              Try Again
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={() => (window.location.href = '/')}>
            Return Home
          </Button>
        </div>
      </div>
    </div>
  );
};



