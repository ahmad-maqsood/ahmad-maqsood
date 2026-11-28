import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const SNAPSHOT_PATH = path.join(ROOT_DIR, 'src', 'data', 'github-snapshot.json');
const MEDIA_DIR = path.join(ROOT_DIR, 'public', 'media');
const OG_IMAGE_PATH = path.join(ROOT_DIR, 'public', 'og-image.png');

const OWNER = 'ahmad-maqsood';
const LISTED_REPOS = [
  'pytorch-pet-breed-classifier',
  'real-estate-price-predictor',
  'classical-ml-projects',
  'python-data-analysis-labs',
  'skerry-island',
  'unitask',
];

/**
 * Verified real screenshots and matplotlib notebook plots from each repository.
 * Every entry maps either to a raw image file or an embedded PNG output cell inside a Jupyter notebook.
 */
const MEDIA_SOURCES = [
  {
    id: 'pet-breed-predictions',
    repo: 'pytorch-pet-breed-classifier',
    kind: 'notebook-png',
    path: '04_evaluation.ipynb',
    cellIndex: 9,
    maxWidth: 1400,
    caption: 'ResNet-50 predictions on the Oxford-IIIT Pet test set',
  },
  {
    id: 'pet-breed-dataset',
    repo: 'pytorch-pet-breed-classifier',
    kind: 'notebook-png',
    path: '02_data_exploration_and_feature_extraction.ipynb',
    cellIndex: 13,
    maxWidth: 1200,
    caption: 'Sample images across the 37 pet breeds in the dataset',
  },
  {
    id: 'pet-breed-custom',
    repo: 'pytorch-pet-breed-classifier',
    kind: 'notebook-png',
    path: '04_evaluation.ipynb',
    cellIndex: 13,
    maxWidth: 1000,
    caption: 'Custom photo inference on a Bengal cat outside the dataset',
  },
  {
    id: 'real-estate-scatter',
    repo: 'real-estate-price-predictor',
    kind: 'notebook-png',
    path: '2_data_visualization.ipynb',
    cellIndex: 27,
    maxWidth: 1200,
    caption: 'Log-transformed Area (Marla) vs Price scatter plot',
  },
  {
    id: 'real-estate-distribution',
    repo: 'real-estate-price-predictor',
    kind: 'notebook-png',
    path: '2_data_visualization.ipynb',
    cellIndex: 8,
    maxWidth: 1200,
    caption: 'Raw vs log-transformed Pakistan property price distribution',
  },
  {
    id: 'classical-ml-heatmap',
    repo: 'classical-ml-projects',
    kind: 'notebook-png',
    path: 'customer-churn-prediction/2_data_visualization.ipynb',
    cellIndex: 36,
    maxWidth: 1200,
    caption: 'Feature correlation heatmap from the Telco customer churn notebook',
  },
  {
    id: 'classical-ml-stroke',
    repo: 'classical-ml-projects',
    kind: 'notebook-png',
    path: 'stroke-prediction/2_data_visualization.ipynb',
    cellIndex: 6,
    maxWidth: 1200,
    caption: 'Correlation heatmap from the stroke risk prediction notebook',
  },
  {
    id: 'data-labs-dashboard',
    repo: 'python-data-analysis-labs',
    kind: 'notebook-png',
    path: 'Data Analysis - 1/sales_data_analysis.ipynb',
    cellIndex: 18,
    maxWidth: 1200,
    caption: 'Four-panel e-commerce order analysis dashboard in Matplotlib',
  },
  {
    id: 'skerry-music',
    repo: 'skerry-island',
    kind: 'raw-image',
    path: 'docs/assets/screenshots/screenshot-music.png',
    maxWidth: 1200,
    caption: 'Skerry Island music controls and synced lyrics on Windows',
  },
  {
    id: 'skerry-system',
    repo: 'skerry-island',
    kind: 'raw-image',
    path: 'docs/assets/screenshots/screenshot-system.png',
    maxWidth: 1200,
    caption: 'Skerry Island live system monitor view on Windows',
  },
  {
    id: 'skerry-themes',
    repo: 'skerry-island',
    kind: 'raw-image',
    path: 'docs/assets/screenshots/screenshot-themes.png',
    maxWidth: 1200,
    caption: 'Skerry Island glass and dark surface theme options',
  },
  {
    id: 'unitask-deadlines',
    repo: 'unitask',
    kind: 'raw-image',
    path: 'docs/screenshots/deadlines.jpg',
    maxWidth: 900,
    caption: 'UniTask coursework deadlines screen on Android',
  },
  {
    id: 'unitask-timetable',
    repo: 'unitask',
    kind: 'raw-image',
    path: 'docs/screenshots/timetable.jpg',
    maxWidth: 900,
    caption: 'UniTask weekly timetable and next-class view on Android',
  },
  {
    id: 'unitask-progress',
    repo: 'unitask',
    kind: 'raw-image',
    path: 'docs/screenshots/progress.jpg',
    maxWidth: 900,
    caption: 'UniTask weekly study progress and course tracking on Android',
  },
];

function buildHeaders(isRaw = false) {
  const headers = {
    'User-Agent': 'ahmad-maqsood-portfolio-sync',
  };
  if (!isRaw) {
    headers.Accept = 'application/vnd.github+json';
  }
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(url, {
      headers: buildHeaders(false),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchBuffer(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      headers: buildHeaders(true),
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} for ${url}`);
    }
    const ab = await res.arrayBuffer();
    return Buffer.from(ab);
  } finally {
    clearTimeout(timer);
  }
}

async function readExistingSnapshot() {
  try {
    const raw = await fs.readFile(SNAPSHOT_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return { syncedAt: null, repos: {}, media: {} };
  }
}

function extractNotebookPng(notebookJson, cellIndex) {
  const cells = Array.isArray(notebookJson?.cells) ? notebookJson.cells : [];
  const preferred = cells[cellIndex];
  const findInCell = (cell) => {
    for (const out of cell?.outputs || []) {
      const png = out?.data?.['image/png'];
      if (png) {
        const b64 = Array.isArray(png) ? png.join('') : String(png);
        return Buffer.from(b64, 'base64');
      }
    }
    return null;
  };
  if (preferred) {
    const found = findInCell(preferred);
    if (found) return found;
  }
  for (const cell of cells) {
    const found = findInCell(cell);
    if (found) return found;
  }
  return null;
}

async function generateOgShareImage() {
  const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="topGlow" cx="50%" cy="0%" r="75%">
      <stop offset="0%" stop-color="#2DD4BF" stop-opacity="0.22"/>
      <stop offset="45%" stop-color="#38BDF8" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#090B10" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="accentBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2DD4BF"/>
      <stop offset="100%" stop-color="#38BDF8"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="#090B10"/>
  <rect width="1200" height="630" fill="url(#topGlow)"/>
  <!-- Subtle neural grid -->
  <g stroke="rgba(255,255,255,0.06)" stroke-width="1">
    <line x1="780" y1="140" x2="960" y2="210"/>
    <line x1="780" y1="140" x2="910" y2="340"/>
    <line x1="960" y1="210" x2="1080" y2="300"/>
    <line x1="910" y1="340" x2="1080" y2="300"/>
    <line x1="910" y1="340" x2="1020" y2="470"/>
    <line x1="760" y1="430" x2="910" y2="340"/>
    <line x1="760" y1="430" x2="1020" y2="470"/>
    <line x1="1080" y1="300" x2="1020" y2="470"/>
  </g>
  <g>
    <circle cx="780" cy="140" r="5" fill="#2DD4BF"/>
    <circle cx="960" cy="210" r="6" fill="#38BDF8"/>
    <circle cx="910" cy="340" r="7" fill="#2DD4BF"/>
    <circle cx="1080" cy="300" r="5" fill="#F4F5F8" fill-opacity="0.7"/>
    <circle cx="760" cy="430" r="5" fill="#38BDF8"/>
    <circle cx="1020" cy="470" r="6" fill="#2DD4BF"/>
  </g>
  <!-- Detection frame corners -->
  <g stroke="#2DD4BF" stroke-width="3" fill="none" stroke-linecap="round">
    <path d="M84 116V84H116"/>
    <path d="M1084 84H1116V116"/>
    <path d="M84 514V546H116"/>
    <path d="M1084 546H1116V514"/>
  </g>
  <rect x="116" y="182" width="68" height="4" rx="2" fill="url(#accentBar)"/>
  <text x="116" y="264" fill="#F4F5F8" font-family="system-ui, -apple-system, sans-serif" font-size="68" font-weight="700" letter-spacing="-1.5">Ahmad Maqsood</text>
  <text x="116" y="330" fill="#A4ADBE" font-family="system-ui, -apple-system, sans-serif" font-size="30" font-weight="400">Computer Vision, Machine Learning, and Python</text>
  <text x="116" y="388" fill="#7B859A" font-family="ui-monospace, SFMono-Regular, monospace" font-size="20">BS Software Engineering · University of Agriculture, Faisalabad</text>
  <text x="116" y="492" fill="#2DD4BF" font-family="ui-monospace, SFMono-Regular, monospace" font-size="20">ahmad-maqsood.github.io/ahmad-maqsood</text>
</svg>`;

  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(OG_IMAGE_PATH);
}

async function sync() {
  await fs.mkdir(MEDIA_DIR, { recursive: true });
  await fs.mkdir(path.dirname(SNAPSHOT_PATH), { recursive: true });

  const existing = await readExistingSnapshot();
  const nextSnapshot = {
    syncedAt: existing.syncedAt || new Date().toISOString(),
    repos: { ...(existing.repos || {}) },
    media: { ...(existing.media || {}) },
  };

  let anyRepoUpdated = false;
  const notebookCache = new Map();

  let repoIndex = new Map();
  try {
    const allRepos = await fetchJson(`https://api.github.com/users/${OWNER}/repos?per_page=100`);
    if (Array.isArray(allRepos)) {
      repoIndex = new Map(allRepos.map((r) => [r.name, r]));
    }
  } catch (err) {
    console.warn(`[sync-github] Could not fetch repo list, keeping cached repo metadata: ${err.message}`);
  }

  for (const repoName of LISTED_REPOS) {
    try {
      const repo =
        repoIndex.get(repoName) ||
        (await fetchJson(`https://api.github.com/repos/${OWNER}/${repoName}`));
      let latestRelease = nextSnapshot.repos[repoName]?.latestRelease || null;
      if (repoName === 'skerry-island' || repoName === 'unitask' || Boolean(process.env.GITHUB_TOKEN)) {
        try {
          const rel = await fetchJson(`https://api.github.com/repos/${OWNER}/${repoName}/releases/latest`);
          if (rel?.tag_name) {
            latestRelease = {
              tagName: rel.tag_name,
              publishedAt: rel.published_at || null,
              url: rel.html_url || null,
            };
          }
        } catch {
          // Repositories without releases return 404; keep null or previous value.
        }
      }

      nextSnapshot.repos[repoName] = {
        name: repo.name,
        description: repo.description || null,
        homepage: repo.homepage || null,
        htmlUrl: repo.html_url,
        language: repo.language || null,
        topics: Array.isArray(repo.topics) ? repo.topics : [],
        stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0,
        forks: typeof repo.forks_count === 'number' ? repo.forks_count : 0,
        license: repo.license?.spdx_id && repo.license.spdx_id !== 'NOASSERTION' ? repo.license.spdx_id : null,
        defaultBranch: repo.default_branch || 'main',
        createdAt: repo.created_at || null,
        pushedAt: repo.pushed_at || null,
        latestRelease,
      };
      anyRepoUpdated = true;
    } catch (err) {
      console.warn(`[sync-github] Kept cached metadata for ${repoName}: ${err.message}`);
    }
  }

  for (const item of MEDIA_SOURCES) {
    const branch = nextSnapshot.repos[item.repo]?.defaultBranch || 'main';
    const outFile = path.join(MEDIA_DIR, `${item.id}.webp`);
    try {
      let inputBuffer = null;
      if (item.kind === 'raw-image') {
        const url = `https://raw.githubusercontent.com/${OWNER}/${item.repo}/${branch}/${encodeURI(item.path)}`;
        inputBuffer = await fetchBuffer(url);
      } else if (item.kind === 'notebook-png') {
        const cacheKey = `${item.repo}/${branch}/${item.path}`;
        let nbJson = notebookCache.get(cacheKey);
        if (!nbJson) {
          const url = `https://raw.githubusercontent.com/${OWNER}/${item.repo}/${branch}/${encodeURI(item.path)}`;
          const rawBuf = await fetchBuffer(url);
          nbJson = JSON.parse(rawBuf.toString('utf8'));
          notebookCache.set(cacheKey, nbJson);
        }
        inputBuffer = extractNotebookPng(nbJson, item.cellIndex);
      }

      if (!inputBuffer) {
        throw new Error('Image buffer not found in source');
      }

      const transformed = await sharp(inputBuffer)
        .rotate()
        .resize({ width: item.maxWidth, withoutEnlargement: true })
        .webp({ quality: 80 })
        .toBuffer({ resolveWithObject: true });

      await fs.writeFile(outFile, transformed.data);
      nextSnapshot.media[item.id] = {
        file: `media/${item.id}.webp`,
        width: transformed.info.width,
        height: transformed.info.height,
        caption: item.caption,
      };
    } catch (err) {
      console.warn(`[sync-github] Kept existing media for ${item.id}: ${err.message}`);
    }
  }

  if (anyRepoUpdated) {
    nextSnapshot.syncedAt = new Date().toISOString();
  }

  await fs.writeFile(SNAPSHOT_PATH, `${JSON.stringify(nextSnapshot, null, 2)}\n`, 'utf8');

  try {
    await generateOgShareImage();
  } catch (err) {
    console.warn(`[sync-github] Could not regenerate OG share image: ${err.message}`);
  }

  console.log(`[sync-github] Snapshot ready (${Object.keys(nextSnapshot.repos).length} repos, ${Object.keys(nextSnapshot.media).length} WebP assets).`);
}

sync().catch((err) => {
  console.warn(`[sync-github] Non-fatal sync error, keeping existing snapshot: ${err.message}`);
  process.exit(0);
});
