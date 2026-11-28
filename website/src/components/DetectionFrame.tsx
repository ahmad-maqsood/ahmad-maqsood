import { useState, type ReactNode } from 'react';
import { Expand } from 'lucide-react';

interface DetectionFrameProps {
  children: ReactNode;
  onActivate?: () => void;
  ariaLabel?: string;
  accent?: 'primary' | 'vibecoded';
  className?: string;
}

/**
 * Computer vision inspired corner reticle brackets that lock cleanly onto a
 * project visual on hover, keyboard focus, or tap. Strictly no fake labels or scores.
 */
export function DetectionFrame({
  children,
  onActivate,
  ariaLabel,
  accent = 'primary',
  className = '',
}: DetectionFrameProps) {
  const [locked, setLocked] = useState(false);

  const bracketColor =
    accent === 'vibecoded'
      ? 'border-indigo-500 dark:border-indigo-300'
      : 'border-teal-600 dark:border-teal-300';

  const content = (
    <div
      className={`group/frame relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] ${className}`}
      onPointerDown={() => setLocked(true)}
      onPointerUp={() => window.setTimeout(() => setLocked(false), 320)}
      onPointerCancel={() => setLocked(false)}
    >
      {children}

      {/* Four precision corner brackets that lock inward on hover, focus, or tap */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-3 transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          locked
            ? 'scale-[0.97] opacity-100'
            : 'scale-[1.03] opacity-40 group-hover/frame:scale-[0.985] group-hover/frame:opacity-100 group-focus-visible/btn:scale-[0.985] group-focus-visible/btn:opacity-100'
        }`}
      >
        <span
          className={`absolute top-0 left-0 h-4 w-4 rounded-tl-[2px] border-t-2 border-l-2 ${bracketColor}`}
        />
        <span
          className={`absolute top-0 right-0 h-4 w-4 rounded-tr-[2px] border-t-2 border-r-2 ${bracketColor}`}
        />
        <span
          className={`absolute bottom-0 left-0 h-4 w-4 rounded-bl-[2px] border-b-2 border-l-2 ${bracketColor}`}
        />
        <span
          className={`absolute right-0 bottom-0 h-4 w-4 rounded-br-[2px] border-r-2 border-b-2 ${bracketColor}`}
        />
      </div>

      {onActivate && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-black/65 text-white opacity-80 backdrop-blur-md transition-opacity duration-200 group-hover/frame:opacity-100"
        >
          <Expand className="h-4 w-4" />
        </span>
      )}
    </div>
  );

  if (!onActivate) {
    return content;
  }

  return (
    <button
      type="button"
      onClick={onActivate}
      aria-label={ariaLabel || 'Enlarge project image'}
      className="group/btn block w-full cursor-zoom-in text-left focus-visible:outline-none"
    >
      {content}
    </button>
  );
}
