import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  children: ReactNode;
}

export function Button({ variant = 'primary', className = '', children, ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 min-h-[44px]';
  const variants = {
    primary: 'bg-green-600 text-white active:bg-green-700',
    secondary: 'bg-gray-100 text-gray-800 active:bg-gray-200',
    danger: 'bg-red-600 text-white active:bg-red-700',
    ghost: 'text-green-600 active:bg-green-50',
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}
