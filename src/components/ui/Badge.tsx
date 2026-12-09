import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'gold' | 'espresso' | 'cream';
  className?: string;
}

const badgeStyles = {
  gold: 'bg-gold/15 text-gold-dark border-gold/35',
  espresso: 'bg-espresso text-cream border-espresso',
  cream: 'bg-cream/90 text-espresso border-beige',
};

export function Badge({ children, variant = 'gold', className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] ${badgeStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
