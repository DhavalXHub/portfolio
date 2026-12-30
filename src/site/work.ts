import type { CSSProperties } from 'react';

/**
 * Everything the site says about your projects.
 *
 * To add one, copy this into WORLDS. It gets a row on the front page and its own page.
 *
 *   {
 *     id: 'chat',                     // short, no spaces
 *     slug: 'real-time-chat',         // the web address: /projects/real-time-chat
 *     name: 'Chat App',
 *     verb: 'Talk in real time',      // a few words for the list
 *     intro: 'One or two sentences.',
 *     stack: ['React', 'Socket.IO'],
 *     code: 'https://github.com/...',
 *     colors: { bg: '#0e7c86', fg: '#ffffff' },
 *   },
 *
 * `live`, `liveLabel`, `video`, `steps`, `broke` and `limits` are optional and appear when filled in.
 */
export type WorldId = string;

export interface World {
  id: WorldId;
  slug: string;
  name: string;
  /** A few words for the project list. */
  verb: string;
  intro: string;
  /** Used to describe the share image. */
  headline?: string;
  steps?: { name: string; detail: string; key?: boolean }[];
  loop?: string;
  broke?: { problem: string; fix: string }[];
  limits?: string;
  stack: string[];
  code: string;
  live?: string;
  /** Button text when `live` is not an app. */
  liveLabel?: string;
  video?: string;
  /** Background and text colour for the row and page. */
  colors?: { bg: string; fg: string };
}

export const WORLDS: World[] = [
  {
    id: 'provefix',
    slug: 'provefix',
    name: 'Provefix',
    verb: 'Fix a bug with proof',
    headline: 'Does the fix\nreally work?',
    intro:
      'Label a GitHub issue and Provefix writes a failing test, then a fix. It opens a draft pull request only if a second machine can repeat the proof.',
    steps: [
      { name: 'Label', detail: 'Someone who can write to the repository adds the label' },
      { name: 'Test', detail: 'Write a test that fails on the original code, then lock it' },
      { name: 'Fix', detail: 'An open model writes a patch inside a sandbox' },
      { name: 'Prove', detail: 'A fresh machine without any AI repeats every check', key: true },
      { name: 'Publish', detail: 'Open a draft pull request, or say how far it got' },
    ],
    broke: [
      {
        problem: 'An extra test could show a fix was wrong, and if the second model then gave no answer, the fix was still called proven.',
        fix: 'A failing extra test now counts, unless the second model says the test itself is wrong.',
      },
      {
        problem: 'A fix that only memorised the values in the test got past every fixed rule.',
        fix: 'The rules now refuse a list copied from the test, and conditions on two of its values.',
      },
    ],
    limits:
      'On 30 real Python bugs it fixed 2 and opened 1 wrong pull request out of 3. The small models run on free machines, and most runs hit the 20 minute limit.',
    stack: ['Python', 'Pydantic AI', 'tree-sitter', 'llama.cpp', 'GitHub Actions', 'bubblewrap', 'React', 'TypeScript'],
    code: 'https://github.com/DhavalXHub/provefix',
    live: 'https://dhavalxhub.github.io/provefix/',
    liveLabel: 'See real runs',
  },
  {
    id: 'personalgpt',
    slug: 'personalgpt',
    name: 'PersonalGPT',
    verb: 'Keep a GPT on a laptop',
    headline: 'Where do your\nfiles go?',
    intro:
      'PersonalGPT is a private assistant that runs on one laptop and answers from your own files. It also includes Forge, a GPT I wrote and trained from scratch with AI help.',
    steps: [
      { name: 'Add', detail: 'Choose a folder for it to read' },
      { name: 'Search', detail: 'Match by meaning and by words, then rerank' },
      { name: 'Answer', detail: 'A local model links sentences to their passages' },
      { name: 'Guard', detail: 'Tool calls that come from text inside a document are refused', key: true },
      { name: 'Approve', detail: 'Anything that changes something waits for you' },
    ],
    broke: [
      {
        problem: 'Links in answers were clickable, so a link planted in a document could send words from your files to a web address.',
        fix: 'Links and images are now shown as plain text with their target.',
      },
      {
        problem: 'Reading files during a chat used more GPU memory than I had planned for.',
        fix: 'Moving that work to the processor made it about 35 times slower, so it stays on the GPU and I wrote the limit down.',
      },
    ],
    limits:
      'Only 75% of answers from files carry a citation, and voice works in English only. It is built for Windows, and the trained weights are not in the repository.',
    stack: ['Python', 'PyTorch', 'FastAPI', 'llama.cpp', 'SQLite', 'React', 'TypeScript', 'Whisper'],
    code: 'https://github.com/DhavalXHub/PersonalGPT',
  },
  {
    id: 'rolevani',
    slug: 'rolevani',
    name: 'Rolevani',
    verb: 'Find an internship',
    headline: 'Say what job\nyou want.',
    intro:
      'Rolevani searches internships and jobs for students and freshers in India, by voice or typing. Newest openings come first, and nothing is sent without your approval.',
    steps: [
      { name: 'Collect', detail: 'Public job sources are read every 30 minutes' },
      { name: 'Ask', detail: 'Speak or type what you want' },
      { name: 'Understand', detail: 'Rules turn it into filters, with a language model for words they miss', key: true },
      { name: 'Search', detail: 'Openings that don’t state what you asked for go in a second list' },
      { name: 'Apply', detail: 'You approve every application' },
    ],
    broke: [
      {
        problem: 'On the first test of 60 adverts, pay was read right in 56.',
        fix: 'I fixed the four misses, and all 60 then read correctly.',
      },
    ],
    limits: 'Few openings are local and few internships state their pay. Sending from Gmail works only for invited test users for now.',
    stack: ['Next.js', 'React', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'Gemini', 'Groq'],
    code: 'https://github.com/DhavalXHub/rolevani',
    live: 'https://rolevani.vercel.app',
  },
  {
    id: 'countercite',
    slug: 'countercite',
    name: 'Countercite',
    verb: 'Question research papers',
    headline: 'Which page\nsays that?',
    intro:
      'Countercite answers questions about research papers on making language models smaller and faster. Each claim links to the passage and PDF page it came from.',
    steps: [
      { name: 'Ask', detail: 'Put a question to the paper library' },
      { name: 'Search', detail: 'Match by meaning and by words' },
      { name: 'Rerank', detail: 'Keep the five strongest passages' },
      { name: 'Judge', detail: 'If the evidence is weak, say the papers don’t answer', key: true },
      { name: 'Cite', detail: 'Write from those passages and link each claim to its page' },
    ],
    broke: [
      {
        problem: 'Plain vector search refused only 5 of 7 questions the papers could not answer.',
        fix: 'I added full-text search and a reranker, and it refused all 7. It’s a small test set, drafted by AI.',
      },
    ],
    limits: 'A cited answer can still be wrong, so check the page. It runs on free tiers, with a few live questions a day.',
    stack: ['Next.js', 'TypeScript', 'Python', 'FastAPI', 'PostgreSQL', 'pgvector', 'ONNX', 'Groq', 'Gemini'],
    code: 'https://github.com/DhavalXHub/countercite',
    live: 'https://countercite-app.vercel.app',
  },
  {
    id: 'meetings',
    slug: 'meeting-action-tracker',
    name: 'Action Tracker',
    verb: 'Turn meetings into tasks',
    headline: 'Who said they’d\ndo that?',
    intro:
      'Meeting Action Tracker turns meeting notes into tasks with owners and deadlines. A person checks and approves them before anything is saved.',
    steps: [
      { name: 'Paste', detail: 'Add meeting notes or upload a text file' },
      { name: 'Extract', detail: 'Gemini drafts tasks, with a rule-based parser if it fails' },
      { name: 'Validate', detail: 'Bad responses, duplicates and owners not in the notes are dropped', key: true },
      { name: 'Review', detail: 'An admin fixes and approves the tasks' },
      { name: 'Track', detail: 'Each person updates the status of their own tasks' },
    ],
    limits: 'It can’t read PDFs, and names that don’t match a registered user stay unassigned.',
    stack: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Gemini', 'Zod'],
    code: 'https://github.com/DhavalXHub/Meeting-Action-Tracker',
    live: 'https://meeting-action-tracker-zeta.vercel.app',
  },
  {
    id: 'academix',
    slug: 'academix-erp',
    name: 'Academix',
    verb: 'Run a college',
    headline: 'One register,\nthree people watching.',
    intro:
      'Academix is a college system for students, faculty and admins. Mark attendance as the teacher and watch the other two screens follow.',
    steps: [
      { name: 'Sign in', detail: 'A JWT carries the person’s role' },
      { name: 'Allow', detail: 'Each request is checked against that role', key: true },
      { name: 'Save', detail: 'Express services write to MongoDB' },
      { name: 'Push', detail: 'Socket.IO sends updates to the right course' },
      { name: 'Show', detail: 'Student, faculty and admin screens read the same data' },
    ],
    broke: [
      {
        problem: 'Live updates could reach people in the wrong course.',
        fix: 'The server now checks the login token when a socket connects, before anyone joins a course room.',
      },
      {
        problem: 'Dashboard queries get long, and they would have swamped the controllers.',
        fix: 'I kept them in separate service modules, so each one can be read and changed on its own.',
      },
    ],
    limits: 'It runs on free hosting that sleeps, so the first visit takes 20 to 30 seconds to wake up.',
    stack: ['React', 'TypeScript', 'Node.js', 'Express', 'MongoDB', 'Socket.IO', 'JWT', 'Recharts'],
    code: 'https://github.com/DhavalXHub/Academix-erp',
    live: 'https://academix-d6jk.onrender.com/',
    video: 'https://youtu.be/NNCnvQNx45E',
  },
  {
    id: 'paventra',
    slug: 'paventra-road-damage-intelligence',
    name: 'Paventra',
    verb: 'Rank road repairs',
    headline: 'Which pothole\ngets fixed first?',
    intro:
      'Paventra takes reports of road damage and works out which repair can’t wait. Drag the sliders. The same rules I wrote for the project score the job in your browser.',
    steps: [
      { name: 'Report', detail: 'Someone sends a road photo and its location' },
      { name: 'Detect', detail: 'YOLOv8 looks for cracks and potholes' },
      { name: 'Score', detail: 'Fuzzy rules weigh damage, traffic, waiting time and safety', key: true },
      { name: 'Assign', detail: 'A coordinator sends a repair crew' },
      { name: 'Check', detail: 'A person inspects the repair photo before the job closes' },
    ],
    loop: 'If the repair photo isn’t good enough, the job goes back to the crew.',
    broke: [
      {
        problem: 'Busy roads always won. In a simple weighted score, heavy traffic could outrank a dangerous pothole on a quiet school road.',
        fix: 'I scored repairs with fuzzy rules instead, so a serious safety risk counts even where traffic is low.',
      },
      {
        problem: 'Testing needed a 10 GB road dataset.',
        fix: 'I generated small sample images, so the tests run on a laptop without the download.',
      },
      {
        problem: 'Survey video and GPS readings didn’t line up, so a frame could land on the wrong spot.',
        fix: 'A frame is only placed when it sits within two seconds of a real GPS reading. Otherwise it is refused.',
      },
    ],
    limits: 'It’s a university prototype that runs locally. No city uses it, and there is no public demo yet.',
    stack: ['Python', 'FastAPI', 'YOLOv8', 'scikit-fuzzy', 'PySpark', 'React', 'TypeScript', 'Leaflet'],
    code: 'https://github.com/DhavalXHub/Paventra',
  },
  {
    id: 'fitline',
    slug: 'fitline-gym',
    name: 'FitLine',
    verb: 'Plan a workout',
    headline: 'What are we\ntraining today?',
    intro:
      'FitLine picks a workout from your experience, your goal and the time you have, then talks you through it. Change the choices and tap off your sets.',
    steps: [
      { name: 'Set up', detail: 'Save your goal and experience' },
      { name: 'Match', detail: 'Filter workouts by level, goal and length', key: true },
      { name: 'Train', detail: 'A timer moves through sets and rests' },
      { name: 'Listen', detail: 'The browser’s voice reads each move and a form tip' },
      { name: 'Save', detail: 'Finished days go to Firestore' },
    ],
    limits:
      'The coach chat uses a language model only when one is connected. Without one, it answers from a short set of written rules.',
    stack: ['React', 'TypeScript', 'Firebase', 'Tailwind CSS', 'shadcn/ui', 'React Query', 'Zod'],
    code: 'https://github.com/DhavalXHub/FitLine',
    live: 'https://fit-line-main.vercel.app/',
  },
  {
    id: 'genquiz',
    slug: 'genquiz',
    name: 'GenQuiz',
    verb: 'Turn notes into a quiz',
    headline: 'Turn this page\ninto a question.',
    intro:
      'GenQuiz reads a PDF and writes a quiz that sticks to what the page says. Pick a passage, then see if you can answer it.',
    steps: [
      { name: 'Upload', detail: 'Add a PDF that contains real text' },
      { name: 'Find', detail: 'Pick the passages that match your topic' },
      { name: 'Write', detail: 'Groq, OpenAI or a local fine-tuned Qwen model drafts questions' },
      { name: 'Check', detail: 'Pydantic rejects questions with missing or broken options', key: true },
      { name: 'Grade', detail: 'Score the answers and export a PDF report' },
    ],
    broke: [
      {
        problem: 'Models returned broken quizzes: missing options, or answers that matched nothing.',
        fix: 'Every question has to pass a Pydantic schema before anyone sees it.',
      },
      {
        problem: 'Scanned PDFs have no text to read, and a model will happily invent questions anyway.',
        fix: 'If a PDF gives fewer than 50 characters, GenQuiz stops and says so.',
      },
    ],
    limits: 'It can’t read scanned pages, and I haven’t measured whether my fine-tuned model beats the base model.',
    stack: ['Python', 'Streamlit', 'PyTorch', 'Transformers', 'LoRA', 'Pydantic', 'PyMuPDF', 'Groq', 'OpenAI'],
    code: 'https://github.com/DhavalXHub/GenQuiz',
  },
  {
    id: 'movie',
    slug: 'movie-success-prediction',
    name: 'Hit or Flop',
    verb: 'Guess against 200 trees',
    headline: 'Would you\nfund this film?',
    intro:
      'I trained 200 decision trees on TMDB movie data. Make your call, then fill the cinema: every seat is one tree’s vote.',
    steps: [
      { name: 'Collect', detail: 'Start from the TMDB movie dataset' },
      { name: 'Label', detail: 'A hit earned more than twice its budget' },
      { name: 'Remove', detail: 'Drop ratings, votes and revenue, which only exist after release', key: true },
      { name: 'Train', detail: 'Fit a random forest of 200 trees' },
      { name: 'Predict', detail: 'Average the trees into one answer' },
    ],
    broke: [
      {
        problem: 'The web form and the training data could list the inputs in a different order, which quietly breaks every prediction.',
        fix: 'I save the column order next to the model and load both together.',
      },
    ],
    limits:
      'The cast and director scores are stand-ins I generated, because the dataset has no such numbers. Treat this as a game, not a forecast.',
    stack: ['Python', 'scikit-learn', 'Pandas', 'NumPy', 'Streamlit'],
    code: 'https://github.com/DhavalXHub/Movie-Success-Prediction',
    live: 'https://movie-success-prediction-gmdpg2ts8mtl8fzriqkujh.streamlit.app/',
  },
];

export const worldById = (id: WorldId) => WORLDS.find((w) => w.id === id)!;
export const worldStyle = (w: World) =>
  (w.colors ? { '--bg': w.colors.bg, '--fg': w.colors.fg, '--soft': w.colors.fg, '--accent': w.colors.fg, '--on-accent': w.colors.bg } : undefined) as CSSProperties | undefined;
export const worldPath = (w: World) => `/projects/${w.slug}`;

/** The end credits on the front page. */
export const FILMS = [
  { title: 'Seven', by: 'David Fincher' },
  { title: 'The Godfather', by: 'Francis Ford Coppola' },
  { title: 'No Country for Old Men', by: 'Joel and Ethan Coen' },
  { title: 'Interstellar', by: 'Christopher Nolan' },
  { title: 'Drive', by: 'Nicolas Winding Refn' },
];

/** Short stories on the front page. `index` points into that project's `broke` list. */
export const STORIES: { world: WorldId; index: number }[] = [
  { world: 'academix', index: 0 },
  { world: 'paventra', index: 0 },
  { world: 'genquiz', index: 1 },
];

export const ME = {
  name: 'Dhaval Thakor',
  email: 'dhavalt840@gmail.com',
  github: 'https://github.com/DhavalXHub',
  linkedin: 'https://www.linkedin.com/in/dhavalt999/',
  resume: '/resume/Dhaval_Thakor_Resume.pdf',
};
