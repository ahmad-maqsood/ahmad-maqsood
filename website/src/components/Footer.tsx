import { ArrowUp, ArrowUpRight } from 'lucide-react';
import {
  CONTACT_LINKS,
  FOOTER_CONTENT,
  NAV_SECTIONS,
  SITE_META,
} from '../data/portfolio';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer
      className="footer-atmosphere relative overflow-hidden border-t border-[var(--border-subtle)] pt-14 sm:pt-16"
      style={{ paddingBottom: 'max(2.5rem, env(safe-area-inset-bottom))' }}
    >
      <div className="page-container">
        {/* Structured editorial 3-column grid */}
        <div className="grid grid-cols-1 gap-10 md:grid-cols-12 md:gap-8 lg:gap-12">
          {/* Identity & focus */}
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] font-display text-sm font-semibold tracking-tight text-[var(--text-primary)] surface-rim"
              >
                {SITE_META.monogram}
              </span>
              <p className="font-display text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-2xl">
                {SITE_META.name}
              </p>
            </div>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              {FOOTER_CONTENT.summary}
            </p>

            <p className="mt-4 font-mono text-xs text-[var(--text-muted)]">
              {FOOTER_CONTENT.location} · Computer Vision &amp; Python
            </p>
          </div>

          {/* Section navigation */}
          <div className="md:col-span-4">
            <p className="font-mono text-xs tracking-wide text-[var(--accent-primary)]">
              Sections
            </p>
            <nav aria-label="Footer sections" className="mt-3">
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
                {NAV_SECTIONS.map((section) => (
                  <li key={section.id}>
                    <a
                      href={`#${section.id}`}
                      className="inline-flex min-h-10 items-center text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                    >
                      {section.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          {/* Profiles & source */}
          <div className="md:col-span-3">
            <p className="font-mono text-xs tracking-wide text-[var(--accent-primary)]">
              Elsewhere
            </p>
            <ul className="mt-3 space-y-1">
              {CONTACT_LINKS.map((item) => (
                <li key={item.id}>
                  <a
                    href={item.href}
                    {...(item.id === 'email' ? {} : { target: '_blank', rel: 'noreferrer' })}
                    className="group inline-flex min-h-10 items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                  >
                    <span>{item.label}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={FOOTER_CONTENT.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex min-h-10 items-center gap-1.5 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                >
                  <span>{FOOTER_CONTENT.sourceLabel}</span>
                  <ArrowUpRight
                    className="h-3.5 w-3.5 text-[var(--text-muted)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]"
                    aria-hidden="true"
                  />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom anchor bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 sm:mt-12 sm:flex-row sm:items-center">
          <p className="font-mono text-xs text-[var(--text-muted)]">
            © {year} {SITE_META.name}
          </p>

          <a
            href="#hero"
            className="group inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)]/80 px-4 py-2 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] whitespace-nowrap"
          >
            <span>{FOOTER_CONTENT.backToTopLabel}</span>
            <ArrowUp
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>
      </div>
    </footer>
  );
}
