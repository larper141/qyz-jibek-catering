import type { ReactNode } from 'react';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
  light?: boolean;
  action?: ReactNode;
  as?: 'h1' | 'h2';
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  align = 'left',
  light = false,
  action,
  as = 'h2',
}: SectionHeadingProps) {
  const alignClasses = align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';
  const HeadingTag = as;

  return (
    <div
      className={`flex flex-col gap-3 ${align === 'center' ? 'max-w-2xl mx-auto' : ''} ${
        action ? 'md:flex-row md:items-end md:justify-between md:max-w-none' : ''
      }`}
    >
      <div className={`flex flex-col gap-3 ${alignClasses}`}>
        <span
          className={`inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] ${
            light ? 'text-gold-light' : 'text-gold-dark'
          }`}
        >
          <span className="h-px w-6 bg-gold" />
          {eyebrow}
        </span>
        <HeadingTag
          className={`font-display text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.08] ${
            light ? 'text-cream' : 'text-espresso'
          }`}
        >
          {title}
        </HeadingTag>
        {subtitle && (
          <p
            className={`max-w-2xl text-sm sm:text-base leading-relaxed ${
              light ? 'text-beige/80' : 'text-umber'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="mt-4 md:mt-0 shrink-0">{action}</div>}
    </div>
  );
}
