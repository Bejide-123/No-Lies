import React from 'react';
import { triggerTap } from '../utils/haptics';

interface ActionButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  children,
  variant = 'primary',
  icon,
  fullWidth = false,
  className = '',
  disabled = false,
  type = 'button',
  onClick,
  ...rest
}) => {
  const base =
    'inline-flex items-center justify-center gap-2.5 rounded-full min-h-[52px] px-6 py-3 lg:px-8 lg:py-3.5 text-base font-extrabold whitespace-nowrap shrink-0 transition-all duration-[120ms] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent focus-visible:ring-offset-2 cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-x-0 disabled:hover:translate-y-0 disabled:hover:shadow-[4px_4px_0_#1F1F1F] motion-reduce:hover:translate-x-0 motion-reduce:hover:translate-y-0';

  const variantStyles =
    variant === 'primary'
      ? 'bg-ink text-cream border-[3px] border-ink shadow-[4px_4px_0_#FFD43B] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#FFD43B] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none'
      : variant === 'secondary'
        ? 'bg-surface text-ink border-[3px] border-ink shadow-[4px_4px_0_#1F1F1F] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#1F1F1F] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none'
        : 'text-ink hover:bg-cream border-[3px] border-transparent hover:border-ink px-4';

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={(e) => {
        if (!disabled) triggerTap();
        onClick?.(e);
      }}
      className={`${base} ${variantStyles} ${
        fullWidth ? 'w-full' : 'w-full sm:w-auto'
      } ${className}`}
      {...rest}
    >
      {icon && <span className="inline-flex shrink-0 items-center">{icon}</span>}
      <span>{children}</span>
    </button>
  );
};
