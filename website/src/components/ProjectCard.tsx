import { useState } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import type { ProjectItem, ProjectMedia } from '../data/portfolio';
import { formatMonthYear, formatStarCount, withBase } from '../utils/portfolio-helpers';
import { DetectionFrame } from './DetectionFrame';
import { SpotlightCard } from './SpotlightCard';

interface ProjectCardProps {
  project: ProjectItem;
  onOpenLightbox: (mediaList: ProjectMedia[], initialIndex: number, projectTitle: string) => void;
}

export function ProjectCard({ project, onOpenLightbox }: ProjectCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const isVibecoded = project.type === 'vibecoded';
  const activeMedia = project.media[activeIndex] || project.media[0];
  const isMobileShowcase =
    project.media.length >= 2 && project.media[0]?.presentation === 'mobile';
  const updatedLabel = formatMonthYear(project.pushedAt);
  const starLabel = formatStarCount(project.stars);

  const metaParts: Array<{ key: string; label: string; tabular?: boolean }> = [];
  if (!isVibecoded) metaParts.push({ key: 'origin', label: 'Self-made' });
  if (project.releaseTag) metaParts.push({ key: 'release', label: project.releaseTag, tabular: true });
  if (starLabel) metaParts.push({ key: 'stars', label: starLabel, tabular: true });
  if (project.license) metaParts.push({ key: 'license', label: project.license });
  if (updatedLabel) metaParts.push({ key: 'updated', label: `Updated ${updatedLabel}` });

  return (
    <SpotlightCard
      variant={project.type}
      className="flex h-full flex-col p-4 sm:p-6"
    >
      <div className="flex h-full min-w-0 flex-col">
        {/* Media stage with Computer Vision corner brackets */}
        {activeMedia && (
          <div className="mb-5">
            {isMobileShowcase ? (
              <DetectionFrame
                accent="vibecoded"
                onActivate={() => onOpenLightbox(project.media, activeIndex, project.title)}
                ariaLabel={`Inspect ${project.title} screenshots in fullscreen lightbox`}
                className="p-3 sm:p-5"
              >
                <div className="relative flex aspect-[16/10] items-center justify-center gap-3 overflow-hidden rounded-xl bg-gradient-to-br from-slate-200/80 via-indigo-100/40 to-slate-200/70 px-3 py-2.5 dark:from-[#0f1320] dark:via-[#141a2e] dark:to-[#0d111b] sm:px-4 sm:py-3">
                  {[
                    project.media[activeIndex],
                    project.media[(activeIndex + 1) % project.media.length],
                  ].map((screen, idx) => (
                    <div
                      key={`${screen.id}-${idx}`}
                      className={`h-full max-h-[195px] overflow-hidden rounded-xl border border-black/10 bg-white shadow-md dark:border-white/12 sm:max-h-[225px] ${
                        idx === 1 ? 'hidden translate-y-2 opacity-90 sm:block' : ''
                      }`}
                    >
                      <img
                        src={withBase(screen.file)}
                        alt={screen.alt}
                        width={screen.width}
                        height={screen.height}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-auto object-cover"
                      />
                    </div>
                  ))}
                </div>
              </DetectionFrame>
            ) : (
              <DetectionFrame
                accent={isVibecoded ? 'vibecoded' : 'primary'}
                onActivate={() => onOpenLightbox(project.media, activeIndex, project.title)}
                ariaLabel={`Inspect ${activeMedia.caption} in fullscreen lightbox`}
                className={activeMedia.presentation === 'plot' ? 'p-2 sm:p-2.5' : 'p-0'}
              >
                {activeMedia.presentation === 'plot' ? (
                  <div className="flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl bg-white p-2">
                    <img
                      src={withBase(activeMedia.file)}
                      alt={activeMedia.alt}
                      width={activeMedia.width}
                      height={activeMedia.height}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="aspect-[16/10] overflow-hidden bg-slate-950">
                    <img
                      src={withBase(activeMedia.file)}
                      alt={activeMedia.alt}
                      width={activeMedia.width}
                      height={activeMedia.height}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover/frame:scale-[1.02]"
                    />
                  </div>
                )}
              </DetectionFrame>
            )}

            {/* Quick media switcher when a card has multiple real images */}
            {project.media.length > 1 && (
              <div className="mt-2.5 flex items-center justify-between gap-2">
                <p className="min-w-0 truncate text-xs text-[var(--text-muted)]">
                  {activeMedia.caption}
                </p>
                <div className="flex shrink-0 items-center gap-1" role="tablist" aria-label={`${project.title} views`}>
                  {project.media.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === activeIndex}
                      aria-label={`Show image ${idx + 1} of ${project.media.length}`}
                      onClick={() => setActiveIndex(idx)}
                      className={`h-9 min-w-9 rounded-lg px-2 font-mono text-[11px] transition-colors sm:h-8 sm:min-w-8 ${
                        idx === activeIndex
                          ? isVibecoded
                            ? 'bg-indigo-600/14 text-indigo-800 dark:bg-indigo-400/18 dark:text-indigo-200'
                            : 'bg-teal-600/14 text-teal-800 dark:bg-teal-400/18 dark:text-teal-200'
                          : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Clear, honest Vibecoded label and explanation (never fine print) */}
        {isVibecoded && (
          <div className="-mx-4 mb-4 border-y border-[var(--vibe-border)] bg-[var(--vibe-surface)] px-4 py-2.5 sm:-mx-6 sm:px-6">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span className="font-mono text-xs font-medium text-indigo-700 dark:text-indigo-300">
                Vibecoded
              </span>
              <span aria-hidden="true" className="text-xs text-[var(--text-muted)]">
                ·
              </span>
              <span className="text-sm text-[var(--text-primary)]">
                {project.vibecodedNotice || 'Built through AI-assisted development.'}
              </span>
            </div>
          </div>
        )}

        {/* Quiet live metadata line */}
        {metaParts.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-mono text-xs text-[var(--text-muted)]">
            {metaParts.map((part, idx) => (
              <span key={part.key} className="inline-flex items-center gap-2">
                {idx > 0 && <span aria-hidden="true">·</span>}
                <span className={part.tabular ? 'tabular-nums' : undefined}>{part.label}</span>
              </span>
            ))}
          </div>
        )}

        {/* Title & subtitle */}
        <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-[1.35rem]">
          {project.title}
        </h3>
        <p
          className={`mt-1 text-sm font-medium ${
            isVibecoded
              ? 'text-indigo-700 dark:text-indigo-300'
              : 'text-[var(--accent-primary)]'
          }`}
        >
          {project.subtitle}
        </p>

        {/* Body */}
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {project.summary}
        </p>

        <ul className="mt-3.5 space-y-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
          {project.details.map((detail) => (
            <li key={detail} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                  isVibecoded
                    ? 'bg-indigo-500/80 dark:bg-indigo-300/80'
                    : 'bg-[var(--accent-primary)] opacity-80'
                }`}
              />
              <span>{detail}</span>
            </li>
          ))}
        </ul>

        {/* Footer stack & links pushed to bottom */}
        <div className="mt-auto pt-5">
          <div className="border-t border-[var(--border-subtle)] pt-4">
            <p className="font-mono text-xs leading-relaxed text-[var(--text-muted)]">
              {isVibecoded ? 'Stack: ' : ''}
              {project.stack.join(' · ')}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                    isVibecoded
                      ? 'bg-indigo-600 text-white hover:bg-indigo-500 dark:bg-indigo-400 dark:text-slate-950 dark:hover:bg-indigo-300'
                      : 'bg-teal-700 text-white hover:bg-teal-600 dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300'
                  }`}
                >
                  <span>{project.liveLabel || 'Website'}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border-strong)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-black/5 dark:hover:bg-white/6 whitespace-nowrap"
              >
                <span>GitHub</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </SpotlightCard>
  );
}
