export function GoldDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <div className="h-px flex-1 gold-hairline" />
      <span className="h-2 w-2 rotate-45 border border-gold bg-gold/30" />
      <div className="h-px flex-1 gold-hairline" />
    </div>
  );
}
