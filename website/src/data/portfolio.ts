import snapshot from './github-snapshot.json';
import type { ProjectType } from '../utils/portfolio-helpers';

export interface ProjectMedia {
  id: string;
  file: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  presentation: 'plot' | 'screenshot' | 'mobile';
}

export interface ProjectHighlight {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  repo: string;
  type: ProjectType;
  featured?: boolean;
  title: string;
  subtitle: string;
  summary: string;
  details: string[];
  stack: string[];
  repoUrl: string;
  liveUrl?: string;
  liveLabel?: string;
  releaseTag?: string | null;
  stars: number;
  license: string | null;
  pushedAt: string | null;
  vibecodedNotice?: string;
  highlights?: ProjectHighlight[];
  media: ProjectMedia[];
}

export interface TimelineEntry {
  id: string;
  period: string;
  title: string;
  context: string;
  description: string;
  relatedRepos?: string[];
  kind: 'education' | 'self-made' | 'vibecoded' | 'current';
}

export interface SkillGroup {
  id: string;
  category: string;
  description: string;
  items: string[];
}

export interface ContactLink {
  id: 'linkedin' | 'github' | 'email';
  label: string;
  handle: string;
  href: string;
  note: string;
}

export interface NavSection {
  id: string;
  label: string;
  shortLabel: string;
}

interface SnapshotRepo {
  name: string;
  description: string | null;
  homepage: string | null;
  htmlUrl: string;
  language: string | null;
  topics: string[];
  stars: number;
  forks: number;
  license: string | null;
  defaultBranch: string;
  createdAt: string | null;
  pushedAt: string | null;
  latestRelease: {
    tagName: string;
    publishedAt: string | null;
    url: string | null;
  } | null;
}

interface SnapshotMedia {
  file: string;
  width: number;
  height: number;
  caption: string;
}

const repoMap = snapshot.repos as Record<string, SnapshotRepo | undefined>;
const mediaMap = snapshot.media as Record<string, SnapshotMedia | undefined>;

function getRepoMeta(repoName: string) {
  const entry = repoMap[repoName];
  return {
    repoUrl: entry?.htmlUrl || `https://github.com/ahmad-maqsood/${repoName}`,
    stars: entry?.stars ?? 0,
    license: entry?.license ?? null,
    pushedAt: entry?.pushedAt ?? null,
    releaseTag: entry?.latestRelease?.tagName ?? null,
  };
}

function getMedia(
  id: string,
  alt: string,
  presentation: ProjectMedia['presentation'],
  fallbackCaption: string
): ProjectMedia | null {
  const entry = mediaMap[id];
  if (!entry) return null;
  return {
    id,
    file: entry.file,
    width: entry.width,
    height: entry.height,
    alt,
    caption: entry.caption || fallbackCaption,
    presentation,
  };
}

function collectMedia(items: Array<ProjectMedia | null>): ProjectMedia[] {
  return items.filter((item): item is ProjectMedia => item !== null);
}

export const SITE_META = {
  name: 'Ahmad Maqsood',
  monogram: 'AM',
  githubUsername: 'ahmad-maqsood',
  githubProfileUrl: 'https://github.com/ahmad-maqsood',
  syncedAt: snapshot.syncedAt,
};

/**
 * Repositories that publish versioned GitHub releases so their latest version
 * tags can be fetched live directly from GitHub at runtime.
 */
export const RELEASE_REPOS = ['skerry-island', 'unitask'] as const;

export const NAV_SECTIONS: NavSection[] = [
  { id: 'hero', label: 'Overview', shortLabel: 'Overview' },
  { id: 'ml-projects', label: 'ML & Data', shortLabel: 'ML & Data' },
  { id: 'vibecoded', label: 'Vibecoded', shortLabel: 'Vibecoded' },
  { id: 'journey', label: 'Journey', shortLabel: 'Journey' },
  { id: 'skills', label: 'Skills', shortLabel: 'Skills' },
  { id: 'about', label: 'About', shortLabel: 'About' },
  { id: 'contact', label: 'Contact', shortLabel: 'Contact' },
];

export const HERO_CONTENT = {
  eyebrow: 'Software Engineering Student · Faisalabad, Pakistan',
  name: 'Ahmad Maqsood',
  tagline: 'Building computer vision models and learning deep learning in Python.',
  intro:
    'I study Software Engineering at the University of Agriculture, Faisalabad. Most of my hands-on coding is in Python with PyTorch, OpenCV, and scikit-learn, alongside a separate set of AI-assisted open-source tools.',
  primaryCta: {
    label: 'View projects',
    href: '#ml-projects',
  },
  secondaryCta: {
    label: 'GitHub',
    href: 'https://github.com/ahmad-maqsood',
  },
};

export const SELF_MADE_SECTION = {
  id: 'ml-projects',
  kicker: 'Self-Made Work',
  heading: 'Machine learning and data science',
  intro:
    'Every project below is coded by hand in Python and Jupyter notebooks. Each repository tracks how I clean real datasets, compare models, and test vision architectures as I learn.',
};

export const VIBECODED_SECTION = {
  id: 'vibecoded',
  kicker: 'Open-Source Apps',
  heading: 'Vibecoded projects',
  intro:
    'These open-source desktop and Android apps were built through AI-assisted development to solve everyday problems I run into myself. I keep them separate from my hand-written Python and ML work so the distinction stays clear.',
  label: 'Vibecoded',
  explanation: 'Built through AI-assisted development.',
};

export const PROJECTS: ProjectItem[] = [
  // 1. Self-made (Featured first)
  {
    id: 'pytorch-pet-breed-classifier',
    repo: 'pytorch-pet-breed-classifier',
    type: 'self-made',
    featured: true,
    title: 'PyTorch Pet Breed Classifier',
    subtitle: 'Transfer learning across 37 cat and dog breeds',
    summary:
      'An end-to-end computer vision project on the Oxford-IIIT Pet Dataset (25 dog breeds and 12 cat breeds). I compared three pretrained vision backbones, fine-tuned ResNet-50 with data augmentation, and deployed the final model as a Streamlit web app.',
    details: [
      'Benchmarked frozen ResNet-50 (91.22% test accuracy), EfficientNet-B0 (85.33%), and MobileNetV3-Large (unstable loss, dropped) over 10 epochs.',
      'Unfroze ResNet-50 layer4 with a two-learning-rate optimizer plus RandomResizedCrop and RandomHorizontalFlip, shrinking the train/test gap from about 8.3 points to 0.7 points (90.77% test vs 91.47% train).',
      'Organized training into reusable Python scripts (going_modular), logged runs with TensorBoard, and tested custom photos outside the benchmark.',
    ],
    stack: ['Python', 'PyTorch', 'torchvision', 'TensorBoard', 'Streamlit'],
    liveUrl: 'https://pytorch-pet-breed-classifier.streamlit.app/',
    liveLabel: 'Try live demo',
    highlights: [
      { label: 'Classes', value: '37 pet breeds' },
      { label: 'Final backbone', value: 'ResNet-50 (layer4)' },
      { label: 'Test accuracy', value: '90.77%' },
      { label: 'Train / test gap', value: '~0.7 pts' },
    ],
    ...getRepoMeta('pytorch-pet-breed-classifier'),
    media: collectMedia([
      getMedia(
        'pet-breed-dataset',
        'Grid of 16 labeled cat and dog photos from the Oxford-IIIT Pet Dataset',
        'plot',
        'Sample images across the 37 pet breeds in the Oxford-IIIT dataset'
      ),
      getMedia(
        'pet-breed-predictions',
        'Three-by-three grid showing true labels and ResNet-50 predicted breeds on the test set',
        'plot',
        'ResNet-50 evaluation predictions on the Oxford-IIIT test split'
      ),
      getMedia(
        'pet-breed-custom',
        'Custom Bengal cat photo tested with the fine-tuned ResNet-50 classifier',
        'plot',
        'Inference check on a custom Bengal cat photo outside the dataset'
      ),
    ]),
  },
  // 2. Self-made
  {
    id: 'real-estate-price-predictor',
    repo: 'real-estate-price-predictor',
    type: 'self-made',
    title: 'Pakistan Real Estate Price Predictor',
    subtitle: 'Regression pipeline on ~85k cleaned listings',
    summary:
      'A classical machine learning pipeline predicting Pakistani property prices from Zameen.com and Graana Kaggle listings. Covers raw string parsing, unit conversion to Marla, exploratory plots, and cross-validated model comparison.',
    details: [
      'Cleaned 116,033 raw rows down to about 84,977 for-sale listings by normalizing PKR text values (Crore, Lac, Arab) and mixed area units into Marla.',
      'Applied one-hot encoding and log-transformed prices, then tuned models with RandomizedSearchCV and 5-fold cross validation.',
      'Random Forest reached R² = 0.79 on the test split, ahead of Decision Tree (0.77) and Linear Regression (0.54).',
    ],
    stack: ['Python', 'scikit-learn', 'Pandas', 'NumPy', 'Matplotlib'],
    highlights: [
      { label: 'Cleaned rows', value: '~84,977 listings' },
      { label: 'Best model', value: 'Random Forest (R² 0.79)' },
    ],
    ...getRepoMeta('real-estate-price-predictor'),
    media: collectMedia([
      getMedia(
        'real-estate-scatter',
        'Scatter plot of log-transformed property area in Marla against price across Pakistan listings',
        'plot',
        'Log-transformed Area (Marla) vs Price scatter plot'
      ),
      getMedia(
        'real-estate-distribution',
        'Side-by-side histograms comparing raw property prices and log-transformed prices',
        'plot',
        'Raw vs log-transformed price distribution'
      ),
    ]),
  },
  // 3. Self-made
  {
    id: 'classical-ml-projects',
    repo: 'classical-ml-projects',
    type: 'self-made',
    title: 'Classical ML Projects',
    subtitle: 'Churn, hotel cancellations, and stroke risk',
    summary:
      'Three end-to-end classification projects following the same structured workflow: data cleaning, exploratory charts, model training, saved encoders, and standalone Python prediction scripts.',
    details: [
      'Customer Churn Prediction: 7,043 Telco records tuned with GridSearchCV; Logistic Regression achieved 81.3% test accuracy.',
      'Hotel Reservation Prediction: 36,275 bookings modeled with Random Forest and RandomizedSearchCV.',
      'Stroke Prediction: addressed heavy class imbalance (about 5% positive cases) using SMOTE and Random Forest.',
    ],
    stack: ['Python', 'scikit-learn', 'Pandas', 'NumPy', 'Matplotlib'],
    highlights: [
      { label: 'Pipelines', value: '3 classification projects' },
      { label: 'Imbalance handling', value: 'SMOTE + Grid/Random search' },
    ],
    ...getRepoMeta('classical-ml-projects'),
    media: collectMedia([
      getMedia(
        'classical-ml-heatmap',
        'Annotated feature correlation heatmap from the Telco customer churn notebook',
        'plot',
        'Numerical feature correlation heatmap (Telco Customer Churn)'
      ),
      getMedia(
        'classical-ml-stroke',
        'Annotated correlation heatmap from the stroke prediction dataset notebook',
        'plot',
        'Feature correlation heatmap (Stroke Prediction)'
      ),
    ]),
  },
  // 4. Self-made
  {
    id: 'python-data-analysis-labs',
    repo: 'python-data-analysis-labs',
    type: 'self-made',
    title: 'Python Data Analysis Labs',
    subtitle: 'Foundational EDA and Matplotlib practice',
    summary:
      'A set of hands-on notebooks focused on cleaning messy CSV files, writing grouped summaries, and plotting clear charts across sales, marketing, customer purchase, and weather datasets.',
    details: [
      'Covers datetime parsing, missing value handling, grouped aggregations, and multi-panel Matplotlib figures.',
      'Built as my practical foundation in Pandas, NumPy, and Matplotlib before moving into machine learning.',
      'Practice prompts were drafted with ChatGPT while all analysis code, cleaning steps, and interpretations were written by hand.',
    ],
    stack: ['Python', 'Pandas', 'NumPy', 'Matplotlib', 'JupyterLab'],
    highlights: [
      { label: 'Datasets', value: 'Sales, marketing, weather' },
      { label: 'Focus', value: 'Cleaning, EDA, plotting' },
    ],
    ...getRepoMeta('python-data-analysis-labs'),
    media: collectMedia([
      getMedia(
        'data-labs-dashboard',
        'Four-panel Matplotlib dashboard showing monthly profit, category revenue, payment usage, and top customers',
        'plot',
        'Four-panel e-commerce order analysis dashboard in Matplotlib'
      ),
    ]),
  },
  // 5. Vibecoded (AI-assisted)
  {
    id: 'skerry-island',
    repo: 'skerry-island',
    type: 'vibecoded',
    title: 'Skerry Island',
    subtitle: 'Dynamic Island for Windows 10 and 11',
    summary:
      'A lightweight floating island at the top of the Windows desktop combining media controls, synced lyrics, notifications, clipboard history, file staging, quick translation, and live system monitoring.',
    details: [
      'Local-first design with no user accounts or cloud sign-in required.',
      'Redesigned and extended from the GPL-3.0 Fly Island project as a separate open-source desktop app.',
      'Published with Windows installers and a dedicated project website.',
    ],
    stack: ['Tauri 2', 'React', 'TypeScript', 'Rust'],
    liveUrl: 'https://ahmad-maqsood.github.io/skerry-island/',
    liveLabel: 'Visit website',
    vibecodedNotice: 'Built through AI-assisted development.',
    ...getRepoMeta('skerry-island'),
    media: collectMedia([
      getMedia(
        'skerry-music',
        'Skerry Island expanded on Windows displaying music playback controls and synced lyrics',
        'screenshot',
        'Music playback controls and synced lyrics view'
      ),
      getMedia(
        'skerry-system',
        'Skerry Island live system monitor showing CPU and memory metrics on Windows',
        'screenshot',
        'Live PC health and system monitor panel'
      ),
      getMedia(
        'skerry-themes',
        'Skerry Island theme picker showing dark and glass surface presets',
        'screenshot',
        'Surface material and theme customization view'
      ),
    ]),
  },
  // 6. Vibecoded (AI-assisted)
  {
    id: 'unitask',
    repo: 'unitask',
    type: 'vibecoded',
    title: 'UniTask',
    subtitle: 'Offline-first Android app for university students',
    summary:
      'An open-source Android planner created for university coursework. Keeps deadlines, weekly timetables, Markdown notes, Pomodoro study timers, and course progress stored offline on the device, with optional Google-backed study groups.',
    details: [
      'No ads, no tracking, and no account required for personal courses, deadlines, or timetables.',
      'Includes Markdown notes with preview, .ics timetable export, study timers, and optional backups.',
      'Maintained publicly on GitHub with regular APK releases.',
    ],
    stack: ['Android', 'Kotlin', 'Jetpack Compose', 'Room', 'Supabase'],
    liveUrl: 'https://ahmad-maqsood.github.io/unitask/',
    liveLabel: 'Visit website',
    vibecodedNotice: 'Built through AI-assisted development.',
    ...getRepoMeta('unitask'),
    media: collectMedia([
      getMedia(
        'unitask-deadlines',
        'UniTask Android app showing upcoming coursework deadlines and course filter chips',
        'mobile',
        'Coursework deadlines and task overview screen'
      ),
      getMedia(
        'unitask-timetable',
        'UniTask Android app displaying a weekly university class timetable',
        'mobile',
        'Weekly class timetable and next-class view'
      ),
      getMedia(
        'unitask-progress',
        'UniTask Android app showing weekly completed tasks and course progress',
        'mobile',
        'Weekly study progress and completion tracking'
      ),
    ]),
  },
];

export const JOURNEY_SECTION = {
  id: 'journey',
  kicker: 'Learning Path',
  heading: 'How my work has progressed',
  intro:
    'A timeline built strictly from my coursework, public repositories, and current work in computer vision.',
};

export const TIMELINE_ENTRIES: TimelineEntry[] = [
  {
    id: 'uaf-degree',
    period: 'Ongoing',
    title: 'BS Software Engineering',
    context: 'University of Agriculture, Faisalabad, Pakistan',
    description:
      'Studying software engineering fundamentals while focusing my independent learning on Python, machine learning, and computer vision.',
    kind: 'education',
  },
  {
    id: 'data-analysis-labs',
    period: 'Feb 2026',
    title: 'Python Data Analysis Foundations',
    context: 'python-data-analysis-labs',
    description:
      'Started publishing structured EDA notebooks with Pandas, NumPy, and Matplotlib across sales, marketing, customer, and weather datasets.',
    relatedRepos: ['python-data-analysis-labs'],
    kind: 'self-made',
  },
  {
    id: 'classical-ml-regression',
    period: 'Mar to Apr 2026',
    title: 'Classical Machine Learning Pipelines',
    context: 'real-estate-price-predictor · classical-ml-projects',
    description:
      'Moved into supervised learning with scikit-learn: cleaned ~85k Pakistani property listings for price regression, and built churn, hotel booking, and SMOTE stroke classifiers.',
    relatedRepos: ['real-estate-price-predictor', 'classical-ml-projects'],
    kind: 'self-made',
  },
  {
    id: 'pytorch-computer-vision',
    period: 'Sep 2026',
    title: 'Deep Learning and Computer Vision with PyTorch',
    context: 'pytorch-pet-breed-classifier',
    description:
      'Trained and compared ResNet-50, EfficientNet-B0, and MobileNetV3-Large on 37 pet breeds, fine-tuned layer4 with augmentation to cut overfitting, and deployed a Streamlit app.',
    relatedRepos: ['pytorch-pet-breed-classifier'],
    kind: 'self-made',
  },
  {
    id: 'opencv-and-ai-assisted-tools',
    period: 'Oct to Nov 2026',
    title: 'Learning OpenCV and Shipping AI-Assisted Open-Source Tools',
    context: 'OpenCV · unitask · skerry-island',
    description:
      'Learned image processing fundamentals with OpenCV in Python while also using AI-assisted workflows to ship two practical open-source tools outside my Python stack: UniTask for student scheduling on Android and Skerry Island for Windows.',
    relatedRepos: ['unitask', 'skerry-island'],
    kind: 'vibecoded',
  },
  {
    id: 'current-computer-vision',
    period: 'Current',
    title: 'Working on Computer Vision',
    context: 'PyTorch · OpenCV · Visual Recognition',
    description:
      'Currently focused on computer vision, combining PyTorch deep learning and OpenCV image processing through hands-on experiments and visual recognition projects.',
    kind: 'current',
  },
];

export const SKILLS_SECTION = {
  id: 'skills',
  kicker: 'Core Toolkit',
  heading: 'Skills I write by hand',
  intro:
    'These are the tools and libraries I actively use in my own Python, machine learning, and computer vision code. Frameworks that appear only in my vibecoded apps are listed on those cards, not here.',
};

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'language',
    category: 'Language',
    description: 'Primary language for scripts, notebooks, and model pipelines.',
    items: ['Python'],
  },
  {
    id: 'vision-dl',
    category: 'Deep Learning & Vision',
    description: 'Image processing, transfer learning, and visual recognition.',
    items: ['PyTorch', 'OpenCV'],
  },
  {
    id: 'ml-data',
    category: 'ML & Data Analysis',
    description: 'Tabular preprocessing, classical models, and visual exploration.',
    items: ['scikit-learn', 'Pandas', 'NumPy', 'Matplotlib'],
  },
  {
    id: 'tools',
    category: 'Environment',
    description: 'Daily tools for writing notebooks, scripts, and experiments.',
    items: ['Jupyter', 'JupyterLab', 'VS Code'],
  },
];

export const ABOUT_SECTION = {
  id: 'about',
  kicker: 'About & Education',
  heading: 'Focused on how machines see',
  paragraphs: [
    'I am Ahmad Maqsood, a BS Software Engineering student at the University of Agriculture, Faisalabad, Pakistan.',
    'My primary interest is computer vision: image processing, image classification, visual recognition, and deep learning. I am currently working through deep learning with PyTorch via structured courses and hands-on projects.',
    'Alongside machine learning and data analysis in Python, I enjoy exploring AI-assisted development to build practical open-source utilities for daily student life.',
  ],
  education: {
    degree: 'BS Software Engineering',
    institution: 'University of Agriculture, Faisalabad (UAF)',
    location: 'Faisalabad, Pakistan',
    focus: 'Computer vision, deep learning with PyTorch, and classical machine learning in Python.',
  },
};

export const CONTACT_SECTION = {
  id: 'contact',
  kicker: 'Connect',
  heading: 'Find me online',
  intro:
    'If you are working on computer vision, machine learning, or open-source software, feel free to connect on a profile below or send me an email.',
};

export const CONTACT_LINKS: ContactLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    handle: '@ahmad-maqsood',
    href: 'https://github.com/ahmad-maqsood',
    note: 'Repositories, notebooks, and open-source releases',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    handle: 'in/ahmad-maqsood2',
    href: 'https://linkedin.com/in/ahmad-maqsood2',
    note: 'Academic updates and professional connections',
  },
  {
    id: 'email',
    label: 'Email',
    handle: 'ahmad.maqsood3516@gmail.com',
    href: 'mailto:ahmad.maqsood3516@gmail.com',
    note: 'The best way to reach me directly',
  },
];

export const FOOTER_CONTENT = {
  summary:
    'BS Software Engineering student at the University of Agriculture, Faisalabad. Working on computer vision with PyTorch and OpenCV in Python.',
  location: 'Faisalabad, Pakistan',
  sourceLabel: 'Profile repository',
  sourceUrl: 'https://github.com/ahmad-maqsood/ahmad-maqsood',
  backToTopLabel: 'Back to top',
};
