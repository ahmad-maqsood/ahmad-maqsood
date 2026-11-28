export type ProjectType = 'self-made' | 'vibecoded';

export interface ProjectLike {
  id: string;
  type: ProjectType;
}

/**
 * Joins an asset path against Vite's BASE_URL (respecting VITE_BASE_PATH).
 */
export function withBase(assetPath: string, baseUrl?: string): string {
  const rawBase =
    baseUrl !== undefined
      ? baseUrl
      : typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
        ? import.meta.env.BASE_URL
        : '/';

  const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;
  const cleanAsset = assetPath.replace(/^\/+/, '');
  return `${normalizedBase}${cleanAsset}`;
}

/**
 * Computes the radius needed for a circular View Transition reveal
 * originating at (originX, originY) to cover the full viewport.
 */
export function computeRevealRadius(
  originX: number,
  originY: number,
  viewportWidth: number,
  viewportHeight: number
): number {
  const dx = Math.max(originX, viewportWidth - originX);
  const dy = Math.max(originY, viewportHeight - originY);
  return Math.hypot(dx, dy);
}

/**
 * Strictly separates self-made and vibecoded projects so they are never mixed.
 */
export function splitProjectsByType<T extends ProjectLike>(
  projects: readonly T[]
): { selfMade: T[]; vibecoded: T[] } {
  const selfMade: T[] = [];
  const vibecoded: T[] = [];

  for (const project of projects) {
    if (project.type === 'self-made') {
      selfMade.push(project);
    } else if (project.type === 'vibecoded') {
      vibecoded.push(project);
    }
  }

  return { selfMade, vibecoded };
}

/**
 * Formats an ISO date string into a clean month-year label (e.g. "Sep 2026").
 */
export function formatMonthYear(isoDate: string | null | undefined): string {
  if (!isoDate) return '';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

/**
 * Formats a GitHub star count cleanly ("1 star", "14 stars", or "" when zero).
 */
export function formatStarCount(stars: number | null | undefined): string {
  if (typeof stars !== 'number' || !Number.isFinite(stars) || stars <= 0) {
    return '';
  }
  const rounded = Math.floor(stars);
  return rounded === 1 ? '1 star' : `${rounded.toLocaleString('en-US')} stars`;
}

export interface LiveRepoMeta {
  stars?: number;
  forks?: number;
  license?: string | null;
  pushedAt?: string | null;
  releaseTag?: string | null;
  repoUrl?: string;
}

export interface RepoBackedProject {
  repo: string;
  stars: number;
  license: string | null;
  pushedAt: string | null;
  releaseTag?: string | null;
  repoUrl: string;
}

/**
 * Merges live GitHub API metadata onto project records without mutating inputs
 * and without erasing cached fallback fields when an individual live field is missing.
 */
export function mergeLiveGitHubMeta<T extends RepoBackedProject>(
  projects: readonly T[],
  liveByRepo: Readonly<Record<string, LiveRepoMeta | undefined>>
): T[] {
  return projects.map((project) => {
    const live = liveByRepo[project.repo];
    if (!live) return project;
    return {
      ...project,
      stars: typeof live.stars === 'number' && Number.isFinite(live.stars) ? live.stars : project.stars,
      license: live.license !== undefined ? live.license : project.license,
      pushedAt: live.pushedAt !== undefined ? live.pushedAt : project.pushedAt,
      releaseTag: live.releaseTag !== undefined ? live.releaseTag : project.releaseTag,
      repoUrl: live.repoUrl || project.repoUrl,
    };
  });
}
