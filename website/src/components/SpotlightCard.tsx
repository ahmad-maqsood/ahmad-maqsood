import { useRef, type CSSProperties, type ReactNode } from 'react';

interface SpotlightCardProps {
  children: ReactNode;
  variant?: 'self-made' | 'vibecoded';
  className?: string;
}

export function SpotlightCard({
  children,
  variant = 'self-made',
  className = '',
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    cardRef.current.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    cardRef.current.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  const style = {
    '--spot-active-color':
      variant === 'vibecoded' ? 'var(--spot-vibe-color)' : 'var(--spot-color)',
  } as CSSProperties;

  const borderClass =
    variant === 'vibecoded'
      ? 'border-[var(--vibe-border)] bg-[var(--bg-surface)]'
      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]';

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      style={style}
      className={`spotlight-card card-container surface-rim rounded-3xl border transition-colors duration-200 ${borderClass} ${className}`}
    >
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
