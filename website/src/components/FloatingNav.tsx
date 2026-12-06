import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Mail, Moon, Sun, X } from 'lucide-react';
import { CONTACT_LINKS, NAV_SECTIONS, SITE_META } from '../data/portfolio';

const EMAIL_LINK = CONTACT_LINKS.find((link) => link.id === 'email');

interface FloatingNavProps {
  activeSection: string;
  theme: 'dark' | 'light';
  onToggleTheme: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export function FloatingNav({ activeSection, theme, onToggleTheme }: FloatingNavProps) {
  const [expanded, setExpanded] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const currentItem =
    NAV_SECTIONS.find((section) => section.id === activeSection) || NAV_SECTIONS[0];

  useEffect(() => {
    if (!expanded) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setExpanded(false);
      }
    };

    const handlePointerDown = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setExpanded(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [expanded]);

  const handleLinkClick = () => {
    setExpanded(false);
  };

  return (
    <header
      className="pointer-events-none fixed inset-x-0 top-0 z-40 flex justify-center"
      style={{
        paddingTop: 'max(0.75rem, env(safe-area-inset-top))',
        paddingLeft: 'max(0.75rem, env(safe-area-inset-left))',
        paddingRight: 'max(0.75rem, env(safe-area-inset-right))',
      }}
    >
      <div ref={navRef} className="pointer-events-auto relative flex w-full max-w-[34rem] flex-col items-center">
        <motion.div
          layout={!prefersReducedMotion}
          transition={{ type: 'spring', stiffness: 420, damping: 34 }}
          className="island-glass max-w-full rounded-[28px] border border-[var(--border-subtle)] px-1.5 py-1.5 sm:px-2"
        >
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Brand Monogram */}
            <a
              href="#hero"
              onClick={handleLinkClick}
              aria-label={`${SITE_META.name}, back to top`}
              className="flex h-11 min-w-11 shrink-0 items-center justify-center rounded-full px-2.5 font-display text-sm font-semibold tracking-tight text-[var(--text-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/8 sm:px-3 whitespace-nowrap"
            >
              {SITE_META.monogram}
            </a>

            <span aria-hidden="true" className="h-4 w-px shrink-0 bg-[var(--border-subtle)]" />

            {/* Expandable Dynamic Island section indicator & menu trigger */}
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              aria-controls="island-nav-menu"
              aria-label={expanded ? 'Close navigation menu' : `Open navigation menu, current section ${currentItem.label}`}
              className="flex h-11 min-w-0 flex-1 items-center justify-between gap-2 rounded-full px-3 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/8 sm:min-w-[11.5rem] sm:flex-none sm:gap-2.5 sm:px-3.5"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span className="hidden font-mono text-xs text-[var(--accent-primary)] min-[360px]:inline">
                  Section
                </span>
                <span className="truncate font-sans text-sm font-medium text-[var(--text-primary)]">
                  {currentItem.shortLabel}
                </span>
              </span>
              {expanded ? (
                <X className="h-4 w-4 shrink-0 text-[var(--text-secondary)]" aria-hidden="true" />
              ) : (
                <ChevronDown
                  className="h-4 w-4 shrink-0 text-[var(--text-secondary)] transition-transform duration-200"
                  aria-hidden="true"
                />
              )}
            </button>

            {/* Email, pinned so it is one tap away from any section */}
            {EMAIL_LINK && (
              <a
                href={EMAIL_LINK.href}
                onClick={handleLinkClick}
                aria-label={`Email ${EMAIL_LINK.handle}`}
                title={EMAIL_LINK.handle}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-black/5 hover:text-[var(--text-primary)] dark:hover:bg-white/8"
              >
                <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
              </a>
            )}

            <span aria-hidden="true" className="h-4 w-px shrink-0 bg-[var(--border-subtle)]" />

            {/* Circular-reveal theme toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-black/5 hover:text-[var(--text-primary)] dark:hover:bg-white/8"
            >
              {theme === 'dark' ? (
                <Sun className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <Moon className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>
          </div>
        </motion.div>

        {/* Expanded Dynamic Island Navigation Drawer */}
        <AnimatePresence>
          {expanded && (
            <motion.nav
              id="island-nav-menu"
              aria-label="Primary"
              initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="island-glass mt-2 max-h-[72dvh] w-full max-w-[26rem] overflow-y-auto rounded-3xl border border-[var(--border-subtle)] p-2.5"
            >
              <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3">
                {NAV_SECTIONS.map((section) => {
                  const isActive = section.id === activeSection;
                  return (
                    <li key={section.id}>
                      <a
                        href={`#${section.id}`}
                        onClick={handleLinkClick}
                        aria-current={isActive ? 'location' : undefined}
                        className={`flex min-h-11 items-center justify-between rounded-2xl px-3.5 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                          isActive
                            ? 'bg-teal-600/12 text-teal-800 dark:bg-teal-400/14 dark:text-teal-200'
                            : 'text-[var(--text-secondary)] hover:bg-black/5 hover:text-[var(--text-primary)] dark:hover:bg-white/7'
                        }`}
                      >
                        <span className="truncate">{section.label}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
