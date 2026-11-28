import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { JOURNEY_SECTION, TIMELINE_ENTRIES } from '../data/portfolio';

export function LearningTimeline() {
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 78%', 'end 68%'],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [1, 1] : [0, 1]);

  return (
    <section
      id={JOURNEY_SECTION.id}
      aria-labelledby="journey-heading"
      className="scroll-mt-28 py-16 sm:py-24 lg:py-28"
    >
      <div className="page-container">
        <div className="max-w-2xl">
          <p className="font-mono text-xs tracking-wide text-[var(--accent-primary)]">
            {JOURNEY_SECTION.kicker}
          </p>
          <h2
            id="journey-heading"
            className="mt-2 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-tight text-[var(--text-primary)] text-balance"
          >
            {JOURNEY_SECTION.heading}
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
            {JOURNEY_SECTION.intro}
          </p>
        </div>

        <div ref={timelineRef} className="relative mt-10 pl-7 sm:mt-16 sm:pl-10">
          {/* Background track */}
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-px bg-[var(--border-subtle)] sm:left-3.5"
          />

          {/* Scroll-drawn progress line */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: lineScaleY, transformOrigin: 'top center' }}
            className="accent-gradient-line absolute top-2 bottom-2 left-2.5 w-[2px] -translate-x-[0.5px] rounded-full sm:left-3.5"
          />

          <ol className="space-y-6 sm:space-y-9">
            {TIMELINE_ENTRIES.map((entry, index) => {
              const isVibe = entry.kind === 'vibecoded';
              const isCurrent = entry.kind === 'current';
              return (
                <motion.li
                  key={entry.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 0.4,
                    delay: prefersReducedMotion ? 0 : Math.min(index * 0.06, 0.24),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="relative"
                >
                  {/* Node marker */}
                  <span
                    aria-hidden="true"
                    className={`absolute -left-7 top-1.5 flex h-5 w-5 items-center justify-center rounded-full border bg-[var(--bg-canvas)] sm:-left-10 sm:h-7 sm:w-7 ${
                      isCurrent
                        ? 'border-teal-600 ring-4 ring-teal-500/15 dark:border-teal-300 dark:ring-teal-400/15'
                        : isVibe
                          ? 'border-indigo-500/50 dark:border-indigo-300/50'
                          : 'border-teal-600/50 dark:border-teal-300/50'
                    }`}
                  >
                    <span
                      className={`rounded-full ${
                        isCurrent
                          ? 'h-2.5 w-2.5 bg-teal-600 dark:bg-teal-300'
                          : isVibe
                            ? 'h-2 w-2 bg-indigo-600 dark:bg-indigo-300'
                            : 'h-2 w-2 bg-teal-600 dark:bg-teal-300'
                      }`}
                    />
                  </span>

                  <div
                    className={`rounded-2xl border p-4 sm:p-6 ${
                      isCurrent
                        ? 'border-teal-600/35 bg-teal-500/[0.045] dark:border-teal-400/35 dark:bg-teal-400/[0.055]'
                        : isVibe
                          ? 'border-[var(--vibe-border)] bg-[var(--vibe-surface)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <span
                        className={`font-mono text-xs font-medium tabular-nums ${
                          isVibe
                            ? 'text-indigo-700 dark:text-indigo-300'
                            : 'text-[var(--accent-primary)]'
                        }`}
                      >
                        {entry.period}
                      </span>
                      <span className="min-w-0 break-words font-mono text-xs text-[var(--text-muted)]">
                        {entry.context}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-lg font-semibold tracking-tight text-[var(--text-primary)] sm:text-xl">
                      {entry.title}
                    </h3>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-[15px]">
                      {entry.description}
                    </p>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
