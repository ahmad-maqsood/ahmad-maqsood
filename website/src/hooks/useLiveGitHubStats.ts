import { useEffect, useState } from 'react';
import type { LiveRepoMeta } from '../utils/portfolio-helpers';

const CACHE_KEY = 'am-live-github-meta-v1';
const CACHE_TTL_MS = 15 * 60 * 1000;

interface CachedPayload {
  fetchedAt: number;
  data: Record<string, LiveRepoMeta>;
}

interface GitHubRepoApiItem {
  name?: string;
  html_url?: string;
  stargazers_count?: number;
  forks_count?: number;
  pushed_at?: string | null;
  license?: { spdx_id?: string | null } | null;
}

interface GitHubReleaseApiItem {
  tag_name?: string;
}

function readSessionCache(): Record<string, LiveRepoMeta> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CachedPayload;
    if (
      typeof parsed?.fetchedAt === 'number' &&
      Date.now() - parsed.fetchedAt < CACHE_TTL_MS &&
      parsed.data &&
      typeof parsed.data === 'object'
    ) {
      return parsed.data;
    }
  } catch {
    // Ignore storage access restrictions
  }
  return null;
}

function writeSessionCache(data: Record<string, LiveRepoMeta>) {
  if (typeof window === 'undefined') return;
  try {
    const payload: CachedPayload = {
      fetchedAt: Date.now(),
      data,
    };
    window.sessionStorage.setItem(CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota or privacy mode errors
  }
}

/**
 * Fetches live repository metadata (star counts, latest release versions,
 * licenses, and last-pushed timestamps) directly from GitHub's public REST API.
 * Uses a single `/users/{owner}/repos` call plus `/releases/latest` for release-bearing
 * apps, cached briefly in sessionStorage to respect unauthenticated API limits.
 */
export function useLiveGitHubStats(
  owner: string,
  repoNames: readonly string[],
  releaseRepos: readonly string[]
): Record<string, LiveRepoMeta> {
  const [liveMap, setLiveMap] = useState<Record<string, LiveRepoMeta>>(
    () => readSessionCache() ?? {}
  );

  const repoKey = repoNames.join(',');
  const releaseKey = releaseRepos.join(',');

  useEffect(() => {
    if (typeof window === 'undefined' || !owner) return;

    const cached = readSessionCache();
    if (cached && Object.keys(cached).length > 0) {
      setLiveMap(cached);
      return;
    }

    const controller = new AbortController();
    const repoSet = new Set(repoKey.split(',').filter(Boolean));
    const releaseList = releaseKey.split(',').filter(Boolean);

    const headers: HeadersInit = {
      Accept: 'application/vnd.github+json',
    };

    async function load() {
      const next: Record<string, LiveRepoMeta> = {};

      // 1. Fetch all public repos in a single request to minimize API rate usage
      try {
        const res = await fetch(
          `https://api.github.com/users/${encodeURIComponent(owner)}/repos?per_page=100&sort=updated`,
          { headers, signal: controller.signal }
        );
        if (res.ok) {
          const items = (await res.json()) as GitHubRepoApiItem[];
          if (Array.isArray(items)) {
            for (const item of items) {
              if (!item?.name || !repoSet.has(item.name)) continue;
              const spdx =
                item.license?.spdx_id && item.license.spdx_id !== 'NOASSERTION'
                  ? item.license.spdx_id
                  : null;
              next[item.name] = {
                stars: typeof item.stargazers_count === 'number' ? item.stargazers_count : 0,
                forks: typeof item.forks_count === 'number' ? item.forks_count : 0,
                license: spdx,
                pushedAt: item.pushed_at ?? null,
                repoUrl: item.html_url || undefined,
              };
            }
          }
        }
      } catch {
        // Offline or aborted: keep build-time snapshot fallback silently
      }

      // 2. Fetch latest release tags directly for apps that publish releases
      await Promise.all(
        releaseList.map(async (repoName) => {
          try {
            const res = await fetch(
              `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repoName)}/releases/latest`,
              { headers, signal: controller.signal }
            );
            if (!res.ok) return;
            const release = (await res.json()) as GitHubReleaseApiItem;
            if (release?.tag_name) {
              next[repoName] = {
                ...(next[repoName] || {}),
                releaseTag: release.tag_name,
              };
            }
          } catch {
            // Keep cached release tag if unreachable
          }
        })
      );

      if (!controller.signal.aborted && Object.keys(next).length > 0) {
        writeSessionCache(next);
        setLiveMap(next);
      }
    }

    void load();

    return () => {
      controller.abort();
    };
  }, [owner, repoKey, releaseKey]);

  return liveMap;
}
