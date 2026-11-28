import { useEffect, useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { ProjectMedia } from '../data/portfolio';
import { withBase } from '../utils/portfolio-helpers';

export interface LightboxState {
  projectTitle: string;
  mediaList: ProjectMedia[];
  index: number;
}

interface ImageLightboxProps {
  state: LightboxState | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function ImageLightbox({ state, onClose, onChangeIndex }: ImageLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!state) return;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight' && state.mediaList.length > 1) {
        onChangeIndex((state.index + 1) % state.mediaList.length);
      } else if (event.key === 'ArrowLeft' && state.mediaList.length > 1) {
        onChangeIndex((state.index - 1 + state.mediaList.length) % state.mediaList.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [state, onClose, onChangeIndex]);

  const activeMedia = state ? state.mediaList[state.index] : null;
  const hasMultiple = Boolean(state && state.mediaList.length > 1);

  return (
    <AnimatePresence>
      {state && activeMedia && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={`${state.projectTitle}: ${activeMedia.caption}`}
          initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md"
          style={{
            paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
            paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))',
            paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
            paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
          }}
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/12 bg-[#0e121c] text-slate-100 shadow-2xl sm:rounded-3xl"
          >
            {/* Header bar */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:gap-4 sm:px-6">
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-white sm:text-base">
                  {state.projectTitle}
                </p>
                <p className="truncate text-xs text-slate-300">
                  {activeMedia.caption}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {hasMultiple && (
                  <span className="font-mono text-xs tabular-nums text-slate-300">
                    {state.index + 1} / {state.mediaList.length}
                  </span>
                )}
                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={onClose}
                  aria-label="Close image lightbox"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/12 bg-white/6 text-white transition-colors hover:bg-white/14"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Image viewport */}
            <div className="relative flex flex-1 items-center justify-center overflow-auto p-3 sm:p-6">
              <div
                className={
                  activeMedia.presentation === 'plot'
                    ? 'rounded-xl bg-white p-2 sm:rounded-2xl sm:p-4'
                    : 'overflow-hidden rounded-xl sm:rounded-2xl'
                }
              >
                <img
                  src={withBase(activeMedia.file)}
                  alt={activeMedia.alt}
                  width={activeMedia.width}
                  height={activeMedia.height}
                  className="max-h-[60dvh] w-auto max-w-full object-contain sm:max-h-[72dvh]"
                />
              </div>

              {hasMultiple && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeIndex((state.index - 1 + state.mediaList.length) % state.mediaList.length)
                    }
                    aria-label="Previous image"
                    className="hidden sm:flex absolute left-4 top-1/2 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white backdrop-blur-md transition-colors hover:bg-black/90"
                  >
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeIndex((state.index + 1) % state.mediaList.length)}
                    aria-label="Next image"
                    className="hidden sm:flex absolute right-4 top-1/2 h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white backdrop-blur-md transition-colors hover:bg-black/90"
                  >
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            {/* Mobile non-overlapping navigation bar */}
            {hasMultiple && (
              <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 sm:hidden">
                <button
                  type="button"
                  onClick={() =>
                    onChangeIndex((state.index - 1 + state.mediaList.length) % state.mediaList.length)
                  }
                  aria-label="Previous image"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/15 bg-white/6 px-3.5 text-xs font-medium text-white"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Previous</span>
                </button>
                <span className="font-mono text-xs tabular-nums text-slate-300">
                  {state.index + 1} / {state.mediaList.length}
                </span>
                <button
                  type="button"
                  onClick={() => onChangeIndex((state.index + 1) % state.mediaList.length)}
                  aria-label="Next image"
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-white/15 bg-white/6 px-3.5 text-xs font-medium text-white"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
