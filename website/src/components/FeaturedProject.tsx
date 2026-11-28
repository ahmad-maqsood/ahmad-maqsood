import { useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import type { ProjectItem, ProjectMedia } from '../data/portfolio';
import { formatMonthYear, formatStarCount, withBase } from '../utils/portfolio-helpers';
import { DetectionFrame } from './DetectionFrame';
import { SpotlightCard } from './SpotlightCard';

interface FeaturedProjectProps {
  project: ProjectItem;
  onOpenLightbox: (mediaList: ProjectMedia[], initialIndex: number, projectTitle: string) => void;
}

export function FeaturedProject({ project, onOpenLightbox }: FeaturedProjectProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const mediaY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [20, -20]);
  const activeMedia = project.media[activeIndex] || project.media[0];
  const starLabel = formatStarCount(project.stars);
  const updatedLabel = formatMonthYear(project.pushedAt);

  return (
    <div ref={containerRef} className="mb-8 sm:mb-12 lg:mb-14">
      <SpotlightCard variant="self-made" className="p-4 sm:p-7 lg:p-10">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-12 lg:gap-10">
          {/* Editorial description column */}
          <div className="flex min-w-0 flex-col justify-between lg:col-span-5">
            <div>
              <div className="mb-4 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-[var(--accent-primary)]">
                <span>Featured project</span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  ·
                </span>
                <span className="text-[var(--text-muted)]">Self-made</span>
                {project.releaseTag && (
                  <>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">
                      ·
                    </span>
                    <span className="tabular-nums text-[var(--text-muted)]">{project.releaseTag}</span>
                  </>
                )}
                {starLabel && (
                  <>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">
                      ·
                    </span>
                    <span className="tabular-nums text-[var(--text-muted)]">{starLabel}</span>
                  </>
                )}
                {project.license && (
                  <>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">
                      ·
                    </span>
                    <span className="text-[var(--text-muted)]">{project.license}</span>
                  </>
                )}
                {updatedLabel && (
                  <>
                    <span aria-hidden="true" className="text-[var(--text-muted)]">
                      ·
                    </span>
                    <span className="text-[var(--text-muted)]">Updated {updatedLabel}</span>
                  </>
                )}
              </div>

              <h3 className="font-display text-[clamp(1.6rem,3vw,2.5rem)] font-semibold leading-[1.12] tracking-tight text-[var(--text-primary)] text-balance">
                {project.title}
              </h3>
              <p className="mt-2 font-sans text-[15px] font-medium text-[var(--accent-primary)] sm:text-base">
                {project.subtitle}
              </p>

              <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)] sm:mt-5 sm:text-[15px]">
                {project.summary}
              </p>

              <ul className="mt-4 space-y-2.5 text-[13px] leading-relaxed text-[var(--text-secondary)] sm:mt-5 sm:text-sm">
                {project.details.map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)] opacity-80"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>

              {/* Verified experiment facts */}
              {project.highlights && project.highlights.length > 0 && (
                <dl className="mt-6 grid grid-cols-1 gap-x-4 gap-y-3.5 border-t border-[var(--border-subtle)] pt-5 min-[380px]:grid-cols-2">
                  {project.highlights.map((item) => (
                    <div key={item.label} className="min-w-0">
                      <dt className="font-mono text-[11px] text-[var(--text-muted)]">
                        {item.label}
                      </dt>
                      <dd className="mt-0.5 font-mono text-sm font-medium tabular-nums text-[var(--text-primary)]">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div className="mt-6 border-t border-[var(--border-subtle)] pt-5 sm:mt-7">
              {/* Unboxed tech stack metadata */}
              <p className="font-mono text-xs leading-relaxed text-[var(--text-muted)]">
                {project.stack.join(' · ')}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-medium text-white transition-transform duration-150 hover:bg-teal-600 active:scale-[0.98] dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300 whitespace-nowrap"
                  >
                    <span>{project.liveLabel || 'Live demo'}</span>
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--border-strong)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/6 whitespace-nowrap"
                >
                  <span>View repository</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Immersive parallax media stage */}
          <div className="min-w-0 lg:sticky lg:top-28 lg:col-span-7">
            <motion.div style={{ y: mediaY }}>
              {activeMedia && (
                <DetectionFrame
                  accent="primary"
                  onActivate={() => onOpenLightbox(project.media, activeIndex, project.title)}
                  ariaLabel={`Inspect ${activeMedia.caption} in fullscreen lightbox`}
                  className="p-2.5 sm:p-4"
                >
                  <div className="overflow-hidden rounded-xl bg-white p-2 sm:p-3">
                    <img
                      src={withBase(activeMedia.file)}
                      alt={activeMedia.alt}
                      width={activeMedia.width}
                      height={activeMedia.height}
                      loading="eager"
                      decoding="async"
                      className="mx-auto max-h-[300px] w-full object-contain sm:max-h-[420px] lg:max-h-[460px]"
                    />
                  </div>
                </DetectionFrame>
              )}

              {activeMedia && (
                <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                  {activeMedia.caption}. Tap or click image to enlarge.
                </p>
              )}

              {/* Interactive figure switcher for real notebook outputs */}
              {project.media.length > 1 && (
                <div
                  className="mt-4 flex flex-wrap gap-2"
                  role="tablist"
                  aria-label="Choose notebook figure"
                >
                  {project.media.map((mediaItem, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={mediaItem.id}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveIndex(idx)}
                        className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap sm:px-3.5 ${
                          isSelected
                            ? 'border-teal-600/40 bg-teal-600/12 text-teal-800 dark:border-teal-400/40 dark:bg-teal-400/14 dark:text-teal-200'
                            : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {idx === 0
                          ? 'Dataset samples'
                          : idx === 1
                            ? 'Test predictions'
                            : 'Custom photo'}
                      </button>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </SpotlightCard>
    </div>
  );
}
