import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRevealRadius,
  formatMonthYear,
  formatStarCount,
  mergeLiveGitHubMeta,
  splitProjectsByType,
  withBase,
} from './portfolio-helpers';
import {
  ABOUT_SECTION,
  CONTACT_LINKS,
  FOOTER_CONTENT,
  HERO_CONTENT,
  JOURNEY_SECTION,
  PROJECTS,
  SELF_MADE_SECTION,
  SKILL_GROUPS,
  SKILLS_SECTION,
  TIMELINE_ENTRIES,
  VIBECODED_SECTION,
} from '../data/portfolio';

test('withBase resolves paths across root and GitHub Pages base paths', () => {
  assert.equal(withBase('media/plot.webp', '/ahmad-maqsood/'), '/ahmad-maqsood/media/plot.webp');
  assert.equal(withBase('/media/plot.webp', '/ahmad-maqsood'), '/ahmad-maqsood/media/plot.webp');
  assert.equal(withBase('favicon.svg', '/'), '/favicon.svg');
});

test('computeRevealRadius covers farthest viewport corner', () => {
  assert.equal(computeRevealRadius(0, 0, 300, 400), 500);
  assert.equal(computeRevealRadius(150, 200, 300, 400), 250);
});

test('formatMonthYear formats valid ISO dates and guards invalid ones', () => {
  assert.equal(formatMonthYear('2026-09-23T06:58:52Z'), 'Sep 2026');
  assert.equal(formatMonthYear(null), '');
  assert.equal(formatMonthYear('not-a-date'), '');
});

test('formatStarCount handles singular, plural, zero, and invalid numbers', () => {
  assert.equal(formatStarCount(0), '');
  assert.equal(formatStarCount(-3), '');
  assert.equal(formatStarCount(null), '');
  assert.equal(formatStarCount(1), '1 star');
  assert.equal(formatStarCount(14), '14 stars');
  assert.equal(formatStarCount(1250), '1,250 stars');
});

test('mergeLiveGitHubMeta overrides variable fields without mutating base projects or losing fallbacks', () => {
  const updated = mergeLiveGitHubMeta(PROJECTS, {
    'skerry-island': {
      stars: 42,
      releaseTag: 'v2.1.0',
      pushedAt: '2026-12-15T10:00:00Z',
    },
    unitask: {
      stars: 99,
    },
  });

  const skerry = updated.find((p) => p.repo === 'skerry-island');
  const unitask = updated.find((p) => p.repo === 'unitask');
  const origSkerry = PROJECTS.find((p) => p.repo === 'skerry-island');

  assert.equal(skerry?.stars, 42);
  assert.equal(skerry?.releaseTag, 'v2.1.0');
  assert.equal(skerry?.pushedAt, '2026-12-15T10:00:00Z');
  assert.equal(unitask?.stars, 99);
  assert.equal(unitask?.releaseTag, PROJECTS.find((p) => p.repo === 'unitask')?.releaseTag);
  assert.notEqual(origSkerry?.stars, 42);
});

test('projects are strictly separated into 4 self-made and 2 vibecoded items with Pet Breed first', () => {
  const { selfMade, vibecoded } = splitProjectsByType(PROJECTS);
  assert.equal(selfMade.length, 4);
  assert.equal(vibecoded.length, 2);

  assert.equal(selfMade[0].repo, 'pytorch-pet-breed-classifier');
  assert.equal(selfMade[0].featured, true);

  assert.deepEqual(
    selfMade.map((p) => p.repo),
    [
      'pytorch-pet-breed-classifier',
      'real-estate-price-predictor',
      'classical-ml-projects',
      'python-data-analysis-labs',
    ]
  );

  assert.deepEqual(
    vibecoded.map((p) => p.repo).sort(),
    ['skerry-island', 'unitask']
  );

  for (const project of vibecoded) {
    assert.ok(
      project.vibecodedNotice && /AI-assisted/i.test(project.vibecodedNotice),
      `Vibecoded project ${project.repo} must carry explicit AI-assisted notice`
    );
  }
});

test('timeline includes OpenCV in Oct to Nov 2026 and a Current computer vision entry below it', () => {
  const octNovIndex = TIMELINE_ENTRIES.findIndex((e) => e.period === 'Oct to Nov 2026');
  assert.ok(octNovIndex >= 0, 'Oct to Nov 2026 timeline entry must exist');

  const octNov = TIMELINE_ENTRIES[octNovIndex];
  assert.match(
    `${octNov.title} ${octNov.context} ${octNov.description}`,
    /OpenCV/,
    'Oct to Nov 2026 entry must mention OpenCV'
  );

  const currentEntry = TIMELINE_ENTRIES[octNovIndex + 1];
  assert.ok(currentEntry, 'A Current entry must appear directly below Oct to Nov 2026');
  assert.equal(currentEntry.period, 'Current');
  assert.equal(currentEntry.kind, 'current');
  assert.match(
    `${currentEntry.title} ${currentEntry.description}`,
    /computer vision/i,
    'Current entry must mention working on computer vision'
  );
});

test('skills list never includes vibecoded-only technologies', () => {
  const listedSkills = SKILL_GROUPS.flatMap((g) => g.items).map((s) => s.toLowerCase());
  const forbiddenInSkills = [
    'react',
    'typescript',
    'rust',
    'tauri',
    'tauri 2',
    'android',
    'kotlin',
    'jetpack compose',
    'room',
    'supabase',
  ];

  for (const tech of forbiddenInSkills) {
    assert.equal(
      listedSkills.includes(tech),
      false,
      `Skill list must not include vibecoded-only tech: ${tech}`
    );
  }

  const expectedSkills = [
    'python',
    'pytorch',
    'opencv',
    'scikit-learn',
    'pandas',
    'numpy',
    'matplotlib',
    'jupyter',
    'jupyterlab',
    'vs code',
  ];
  for (const skill of expectedSkills) {
    assert.equal(listedSkills.includes(skill), true, `Missing expected skill: ${skill}`);
  }
});

test('copy contains no em dashes, no banned buzzwords, and no Built-for footer text', () => {
  const allCopy = JSON.stringify({
    HERO_CONTENT,
    SELF_MADE_SECTION,
    VIBECODED_SECTION,
    PROJECTS,
    JOURNEY_SECTION,
    TIMELINE_ENTRIES,
    SKILLS_SECTION,
    SKILL_GROUPS,
    ABOUT_SECTION,
    CONTACT_LINKS,
    FOOTER_CONTENT,
  });

  assert.equal(allCopy.includes('\u2014'), false, 'Copy must not contain em dashes');
  assert.equal(/\b(passionate|guru|ninja|rockstar)\b/i.test(allCopy), false, 'Copy must not contain banned buzzwords');
  assert.equal(allCopy.includes('Built for ahmad-maqsood.github.io/ahmad-maqsood'), false, 'Footer must not include Built for line');
});

test('contact links include only GitHub, LinkedIn, and Instagram with no email or phone', () => {
  assert.deepEqual(
    CONTACT_LINKS.map((l) => l.id).sort(),
    ['github', 'instagram', 'linkedin']
  );
  for (const link of CONTACT_LINKS) {
    assert.equal(link.href.startsWith('mailto:'), false);
    assert.equal(link.href.startsWith('tel:'), false);
  }
});
