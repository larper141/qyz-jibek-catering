import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router-dom';

type ButtonVariant = 'primary' | 'secondary' | 'outlineLight' | 'gold' | 'ghost' | 'light';
type ButtonSize = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  className?: string;
}

type ButtonAsButton = BaseProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    to?: undefined;
  };

type ButtonAsLink = BaseProps & {
  to: string;
};

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'bg-espresso text-cream hover:bg-cocoa border border-espresso shadow-luxury-sm hover:shadow-luxury',
  secondary:
    'bg-transparent text-espresso border border-espresso/30 hover:border-espresso hover:bg-ivory',
  outlineLight:
    'bg-obsidian/45 text-cream border border-gold/65 hover:bg-cream/15 hover:text-gold-light hover:border-gold-light backdrop-blur-sm',
  gold:
    'bg-gold text-obsidian hover:bg-gold-light border border-gold shadow-gold font-semibold',
  ghost:
    'bg-transparent text-espresso hover:bg-ivory/80 border border-transparent',
  light:
    'bg-cream/95 text-espresso hover:bg-cream border border-cream shadow-luxury-sm',
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-xs tracking-wider uppercase',
  md: 'px-6 py-3 text-sm tracking-wide',
  lg: 'px-8 py-4 text-sm md:text-base tracking-wide',
};

export function Button(props: ButtonProps) {
  const { variant = 'primary', size = 'md', children, className = '', ...rest } = props;
  const classes = [
    'inline-flex items-center justify-center gap-2.5 rounded-full font-medium text-center sm:whitespace-nowrap',
    'transition-all duration-300 ease-luxury active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none',
    variantStyles[variant],
    sizeStyles[size],
    className,
  ].join(' ');

  if ('to' in props && props.to !== undefined) {
    return (
      <Link to={props.to} className={classes}>
        {children}
      </Link>
    );
  }

  const buttonProps = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
