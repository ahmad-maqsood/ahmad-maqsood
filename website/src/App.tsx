import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDown, ArrowUpRight, Github, Instagram, Linkedin } from 'lucide-react';
import {
  ABOUT_SECTION,
  CONTACT_LINKS,
  CONTACT_SECTION,
  HERO_CONTENT,
  NAV_SECTIONS,
  PROJECTS,
  RELEASE_REPOS,
  SELF_MADE_SECTION,
  SITE_META,
  SKILL_GROUPS,
  SKILLS_SECTION,
  VIBECODED_SECTION,
  type ProjectMedia,
} from './data/portfolio';
import {
  computeRevealRadius,
  mergeLiveGitHubMeta,
  splitProjectsByType,
} from './utils/portfolio-helpers';
import { useLiveGitHubStats } from './hooks/useLiveGitHubStats';
import { FeaturedProject } from './components/FeaturedProject';
import { FloatingNav } from './components/FloatingNav';
import { Footer } from './components/Footer';
import { ImageLightbox, type LightboxState } from './components/ImageLightbox';
import { LearningTimeline } from './components/LearningTimeline';
import { NeuralNetworkCanvas } from './components/NeuralNetworkCanvas';
import { ProjectCard } from './components/ProjectCard';
import { SpotlightCard } from './components/SpotlightCard';

const THEME_STORAGE_KEY = 'am-portfolio-theme';

type DocumentWithTransition = Document & {
  startViewTransition?: (callback: () => void) => {
    ready: Promise<void>;
  };
};

function getInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Ignore restricted storage access
  }
  return 'dark';
}

export default function App() {
  const [theme, setTheme] = useState<'dark' | 'light'>(getInitialTheme);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const trackedRepoNames = useMemo(() => PROJECTS.map((p) => p.repo), []);
  const liveGitHubMeta = useLiveGitHubStats(
    SITE_META.githubUsername,
    trackedRepoNames,
    RELEASE_REPOS
  );

  const liveProjects = useMemo(
    () => mergeLiveGitHubMeta(PROJECTS, liveGitHubMeta),
    [liveGitHubMeta]
  );

  const { selfMade, vibecoded } = useMemo(
    () => splitProjectsByType(liveProjects),
    [liveProjects]
  );
  const featuredProject = selfMade[0];
  const secondarySelfMade = selfMade.slice(1);

  // Sync theme to documentElement and localStorage
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Circular View Transition theme toggle with simple instant fallback
  const handleToggleTheme = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      const nextTheme: 'dark' | 'light' = theme === 'dark' ? 'light' : 'dark';
      const doc = document as DocumentWithTransition;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const applyTheme = () => {
        document.documentElement.classList.toggle('dark', nextTheme === 'dark');
        setTheme(nextTheme);
      };

      if (!doc.startViewTransition || reduced) {
        applyTheme();
        return;
      }

      const rect = event.currentTarget.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;
      const endRadius = computeRevealRadius(
        originX,
        originY,
        window.innerWidth,
        window.innerHeight
      );

      const transition = doc.startViewTransition(() => {
        applyTheme();
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${originX}px ${originY}px)`,
                `circle(${endRadius}px at ${originX}px ${originY}px)`,
              ],
            },
            {
              duration: 460,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {
          // Fallback already applied
        });
    },
    [theme]
  );

  // Track active section cleanly for the Floating Dynamic Island nav pill
  useEffect(() => {
    const ids = NAV_SECTIONS.map((s) => s.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const ratios = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          ratios.set(entry.target.id, entry.isIntersecting ? entry.intersectionRatio : 0);
        }

        let bestId = '';
        let bestRatio = 0;
        for (const id of ids) {
          const ratio = ratios.get(id) ?? 0;
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestId = id;
          }
        }

        if (bestId) {
          setActiveSection(bestId);
        } else {
          // Fallback based on scroll offset when between sections
          const scrollMid = window.scrollY + window.innerHeight * 0.35;
          let fallback = ids[0];
          for (const el of elements) {
            if (el.offsetTop <= scrollMid) {
              fallback = el.id;
            }
          }
          setActiveSection(fallback);
        }
      },
      {
        rootMargin: '-18% 0px -45% 0px',
        threshold: [0, 0.15, 0.35, 0.6, 0.85],
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const handleOpenLightbox = useCallback(
    (mediaList: ProjectMedia[], initialIndex: number, projectTitle: string) => {
      setLightbox({ mediaList, index: initialIndex, projectTitle });
    },
    []
  );

  const contactIcon = (id: 'github' | 'linkedin' | 'instagram') => {
    if (id === 'github') return <Github className="h-5 w-5" aria-hidden="true" />;
    if (id === 'linkedin') return <Linkedin className="h-5 w-5" aria-hidden="true" />;
    return <Instagram className="h-5 w-5" aria-hidden="true" />;
  };

  return (
    <div className="relative min-h-svh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Subtle film grain layer */}
      <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-30" />

      {/* Skip link for keyboard accessibility */}
      <a
        href="#ml-projects"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-xl focus:bg-teal-700 focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white"
      >
        Skip to projects
      </a>

      {/* 1. Floating Dynamic Island Navigation */}
      <FloatingNav
        activeSection={activeSection}
        theme={theme}
        onToggleTheme={handleToggleTheme}
      />

      <main>
        {/* 2. Hero */}
        <section
          id="hero"
          className="hero-atmosphere relative flex min-h-[min(100svh,54rem)] items-center overflow-hidden pt-24 pb-16 sm:pt-32 sm:pb-24"
        >
          <NeuralNetworkCanvas theme={theme} />

          {/* Readability gradient veil keeping hero text effortlessly legible */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_54%_62%_at_24%_52%,var(--bg-canvas)_16%,transparent_80%)] opacity-80"
          />

          <div className="page-container relative z-10">
            <div className="max-w-3xl">
              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="font-mono text-xs tracking-wide text-[var(--accent-primary)] sm:text-[13px]"
              >
                {HERO_CONTENT.eyebrow}
              </motion.p>

              <motion.h1
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: prefersReducedMotion ? 0 : 0.06, ease: [0.16, 1, 0.3, 1] }}
                className="mt-4 font-display text-[clamp(2.5rem,7.2vw,5.25rem)] font-bold leading-[1.02] tracking-[-0.03em] text-[var(--text-primary)] text-balance"
              >
                {HERO_CONTENT.name}
              </motion.h1>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: prefersReducedMotion ? 0 : 0.12, ease: [0.16, 1, 0.3, 1] }}
                className="mt-5 font-display text-[clamp(1.25rem,2.6vw,1.9rem)] font-medium leading-[1.28] tracking-tight text-[var(--text-primary)] text-balance"
              >
                Building <span className="accent-gradient-text">computer vision</span> models and
                learning deep learning in Python.
              </motion.p>

              <motion.p
                initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: prefersReducedMotion ? 0 : 0.18, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6 max-w-2xl text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base"
              >
                {HERO_CONTENT.intro}
              </motion.p>

              <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: prefersReducedMotion ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="mt-9 flex flex-wrap items-center gap-3.5"
              >
                <a
                  href={HERO_CONTENT.primaryCta.href}
                  className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-teal-700 px-6 py-3 text-sm font-medium text-white shadow-sm transition-transform duration-150 hover:bg-teal-600 active:scale-[0.98] dark:bg-teal-400 dark:text-slate-950 dark:hover:bg-teal-300 whitespace-nowrap"
                >
                  <span>{HERO_CONTENT.primaryCta.label}</span>
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href={HERO_CONTENT.secondaryCta.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-12 items-center gap-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/80 px-5 py-3 text-sm font-medium text-[var(--text-primary)] backdrop-blur-sm transition-colors hover:bg-black/5 dark:hover:bg-white/6 whitespace-nowrap"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>{HERO_CONTENT.secondaryCta.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
                </a>
              </motion.div>
            </div>
          </div>
        </section>

        {/* 3. Machine Learning and Data Science (Self-Made) */}
        <section
          id={SELF_MADE_SECTION.id}
          aria-labelledby="self-made-heading"
          className="scroll-mt-28 border-t border-[var(--border-subtle)] py-16 sm:py-24 lg:py-28"
        >
          <div className="page-container">
            <div className="mb-10 max-w-2xl sm:mb-14">
              <p className="font-mono text-xs tracking-wide text-[var(--accent-primary)]">
                {SELF_MADE_SECTION.kicker}
              </p>
              <h2
                id="self-made-heading"
                className="mt-2 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-tight text-[var(--text-primary)] text-balance"
              >
                {SELF_MADE_SECTION.heading}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {SELF_MADE_SECTION.intro}
              </p>
            </div>

            {featuredProject && (
              <FeaturedProject
                project={featuredProject}
                onOpenLightbox={handleOpenLightbox}
              />
            )}

            <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-7">
              {secondarySelfMade.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{
                    duration: 0.42,
                    delay: prefersReducedMotion ? 0 : index * 0.06,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={
                    index === secondarySelfMade.length - 1 && secondarySelfMade.length % 2 === 1
                      ? 'md:col-span-2 lg:col-span-1'
                      : undefined
                  }
                >
                  <ProjectCard
                    project={project}
                    onOpenLightbox={handleOpenLightbox}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Vibecoded Projects (Separate Section with Quieter Tint & Explicit Labeling) */}
        <section
          id={VIBECODED_SECTION.id}
          aria-labelledby="vibecoded-heading"
          className="vibe-section-surface scroll-mt-28 border-t border-[var(--vibe-border)] py-16 sm:py-24 lg:py-28"
        >
          <div className="page-container">
            <div className="mb-10 max-w-2xl sm:mb-14">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-xs tracking-wide text-indigo-700 dark:text-indigo-300">
                <span>{VIBECODED_SECTION.kicker}</span>
                <span aria-hidden="true" className="text-[var(--text-muted)]">
                  ·
                </span>
                <span>{VIBECODED_SECTION.label}</span>
              </div>
              <h2
                id="vibecoded-heading"
                className="mt-2 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-tight text-[var(--text-primary)] text-balance"
              >
                {VIBECODED_SECTION.heading}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {VIBECODED_SECTION.intro}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-8">
              {vibecoded.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.18 }}
                  transition={{
                    duration: 0.42,
                    delay: prefersReducedMotion ? 0 : index * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  <ProjectCard
                    project={project}
                    onOpenLightbox={handleOpenLightbox}
                  />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Learning Journey */}
        <div className="border-t border-[var(--border-subtle)]">
          <LearningTimeline />
        </div>

        {/* 6. Skills (Grouped, no percentage bars or ratings, strictly self-made stack) */}
        <section
          id={SKILLS_SECTION.id}
          aria-labelledby="skills-heading"
          className="scroll-mt-28 border-t border-[var(--border-subtle)] py-16 sm:py-24 lg:py-28"
        >
          <div className="page-container">
            <div className="max-w-2xl">
              <p className="font-mono text-xs tracking-wide text-[var(--accent-primary)]">
                {SKILLS_SECTION.kicker}
              </p>
              <h2
                id="skills-heading"
                className="mt-2 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-tight text-[var(--text-primary)] text-balance"
              >
                {SKILLS_SECTION.heading}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {SKILLS_SECTION.intro}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4 2xl:gap-6">
              {SKILL_GROUPS.map((group) => (
                <SpotlightCard key={group.id} variant="self-made" className="p-5 sm:p-6">
                  <h3 className="font-display text-lg font-semibold tracking-tight text-[var(--text-primary)]">
                    {group.category}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-muted)]">
                    {group.description}
                  </p>
                  <ul className="mt-5 space-y-2.5 border-t border-[var(--border-subtle)] pt-4">
                    {group.items.map((item) => (
                      <li
                        key={item}
                        className="font-mono text-sm font-medium text-[var(--text-primary)]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </SpotlightCard>
              ))}
            </div>
          </div>
        </section>

        {/* 7. About and Education */}
        <section
          id={ABOUT_SECTION.id}
          aria-labelledby="about-heading"
          className="scroll-mt-28 border-t border-[var(--border-subtle)] py-16 sm:py-24 lg:py-28"
        >
          <div className="page-container">
            <div className="grid grid-cols-1 gap-9 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <p className="font-mono text-xs tracking-wide text-[var(--accent-primary)]">
                  {ABOUT_SECTION.kicker}
                </p>
                <h2
                  id="about-heading"
                  className="mt-2 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-tight text-[var(--text-primary)] text-balance"
                >
                  {ABOUT_SECTION.heading}
                </h2>
                <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
                  {ABOUT_SECTION.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 lg:pt-8">
                <SpotlightCard variant="self-made" className="p-5 sm:p-7">
                  <p className="font-mono text-xs tracking-wide text-[var(--accent-primary)]">
                    Education
                  </p>
                  <h3 className="mt-2 font-display text-xl font-semibold tracking-tight text-[var(--text-primary)]">
                    {ABOUT_SECTION.education.degree}
                  </h3>
                  <p className="mt-1 text-base font-medium text-[var(--text-secondary)]">
                    {ABOUT_SECTION.education.institution}
                  </p>
                  <p className="mt-1 font-mono text-xs text-[var(--text-muted)]">
                    {ABOUT_SECTION.education.location}
                  </p>

                  <div className="mt-5 border-t border-[var(--border-subtle)] pt-4">
                    <p className="font-mono text-xs text-[var(--text-muted)]">Primary focus</p>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {ABOUT_SECTION.education.focus}
                    </p>
                  </div>
                </SpotlightCard>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Contact (LinkedIn, GitHub, Instagram only; no email, phone, or form) */}
        <section
          id={CONTACT_SECTION.id}
          aria-labelledby="contact-heading"
          className="scroll-mt-28 border-t border-[var(--border-subtle)] py-16 sm:py-24 lg:py-28"
        >
          <div className="page-container">
            <div className="max-w-2xl">
              <p className="font-mono text-xs tracking-wide text-[var(--accent-primary)]">
                {CONTACT_SECTION.kicker}
              </p>
              <h2
                id="contact-heading"
                className="mt-2 font-display text-[clamp(1.75rem,3.6vw,3rem)] font-semibold leading-[1.1] tracking-tight text-[var(--text-primary)] text-balance"
              >
                {CONTACT_SECTION.heading}
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-[var(--text-secondary)] sm:text-base">
                {CONTACT_SECTION.intro}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-3">
              {CONTACT_LINKS.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group surface-rim flex h-full min-w-0 flex-col rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-strong)] sm:p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[var(--accent-primary)]">
                      {contactIcon(item.id)}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-[var(--text-muted)] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--text-primary)]"
                      aria-hidden="true"
                    />
                  </div>
                  <div className="mt-6 min-w-0">
                    <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
                      {item.label}
                    </p>
                    <p className="mt-0.5 break-words font-mono text-xs text-[var(--accent-primary)]">
                      {item.handle}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-muted)]">{item.note}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* 9. Footer */}
      <Footer />

      {/* Lightbox Modal */}
      <ImageLightbox
        state={lightbox}
        onClose={() => setLightbox(null)}
        onChangeIndex={(nextIndex) =>
          setLightbox((prev) => (prev ? { ...prev, index: nextIndex } : null))
        }
      />
    </div>
  );
}
