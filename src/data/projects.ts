import { person } from './portfolio';

export interface Project {
  slug: string;
  title: string;
  category: string;
  color: string;
  surface: 'metal' | 'garden' | 'crystal' | 'network' | 'lava' | 'dune' | 'ice' | 'gas' | 'marble' | 'mosaic';
  summary: string;
  problem: string;
  implementation: string[];
  path: string[];
  lesson: string;
  stack: string[];
  repo: string;
  demo?: string;
  image?: [string, string];
  origin?: { id: string; title: string; description: string; source: string };
}

const github = person.github + '/';
export const projects: Project[] = [
  {
    slug: 'documerge',
    title: 'DocuMerge',
    category: 'Document automation',
    surface: 'metal',
    color: '#a6d6ff',
    summary:
      'Collect PDFs, photos and Word documents, arrange the pages and download one validated PDF.',
    problem:
      'A single application packet can contain a scan, a letter and several PDFs. Converting them separately makes it easy to miss a file or lose the intended order.',
    implementation: [
      'A React and Vite interface sends multipart uploads to FastAPI. The API validates inputs before processing them.',
      'An isolated worker converts images and uses LibreOffice for DOCX files. The job runs synchronously in the local version.',
      'The worker combines files in the chosen order and validates the result. The job API exposes status, download and deletion.',
    ],
    path: ['React client', 'FastAPI job', 'Conversion worker', 'Validated PDF'],
    lesson:
      'Validation belongs at both ends of a conversion. A readable upload does not guarantee a usable output. The demo also uses temporary storage, so download the result before leaving.',
    stack: ['React', 'Vite', 'FastAPI', 'Python', 'Docker', 'REST APIs', 'LibreOffice'],
    repo: github + 'DocuMerge',
    demo: 'https://documerge.onrender.com/',
    image: ['documents-ui.webp', 'DocuMerge document collection and conversion interface'],
  },
  {
    slug: 'neogarden-enhanced',
    title: 'NeoGarden Enhanced',
    category: 'Landscape design',
    surface: 'garden',
    color: '#88f3be',
    summary:
      'A garden editor that suggests planting arrangements and lets people refine them directly on a grid.',
    problem:
      'Moving a plant changes the space available to its neighbours. A useful planner needs to respond to manual edits as well as generate a first arrangement.',
    implementation: [
      'On our five-person team, I worked on the editor layout, AI integration and backend routes. I also helped test and document the planner.',
      'Node.js and Express serve plant information and handle layout requests through REST APIs.',
      'Rule-based placement proposes an arrangement. The editor keeps rendering separate from planting rules so people can revise the result.',
    ],
    path: ['Grid editor', 'Express API', 'Placement rules', 'Editable layout'],
    lesson:
      'Treat a suggestion as another editable layout. That lets a designer move a single plant without losing the rest of the plan.',
    stack: ['JavaScript', 'HTML', 'CSS', 'Node.js', 'Express.js', 'REST APIs', 'Vercel'],
    repo: github + 'NeoGarden-Enhanced',
    demo: 'https://neo-garden-enhanced-ue33.vercel.app/',
    image: ['garden-ui.webp', 'NeoGarden grid editor and garden design tools'],
  },
  {
    slug: 'visionforge-ai',
    title: 'VisionForge AI',
    category: 'Computer vision',
    surface: 'crystal',
    color: '#bb9cff',
    summary:
      'A local studio for describing an image or video edit, inspecting the generated Python and previewing the output.',
    problem:
      'A generated script can finish without producing a readable image. An editing studio needs to distinguish that failure from a model error or an unavailable worker.',
    implementation: [
      'A React workspace sends requests to a FastAPI agent. SQLite records jobs, while Chroma retrieves technical references for Ollama.',
      'A host supervisor dispatches scripts to disposable CPU containers. A separate decoder checks media before it reaches the preview.',
      'The studio records attempts before validation and lets users compare scripts, tracebacks and artifacts. Repairable failures permit up to three corrections.',
    ],
    path: ['React studio', 'FastAPI + Chroma', 'Ollama', 'Docker worker', 'Media decoder'],
    lesson:
      'Keep each attempt in its own output directory. A previous image could otherwise make a failed retry look successful.',
    stack: [
      'React',
      'Python',
      'FastAPI',
      'SQLite',
      'Chroma',
      'Ollama',
      'Docker',
      'Computer vision',
      'RAG',
      'OpenCV',
    ],
    repo: github + 'visionforge-ai',
    image: ['workspace.png', 'VisionForge studio workspace with media editing controls'],
    origin: {
      id: 'rag-agent',
      title: 'RAG Agent',
      description:
        'VisionForge grew out of my Python agent for computer vision tasks. It split PDF, HTML and text references into passages, indexed them in Chroma with Nomic embeddings and retrieved relevant examples for a local model running in Ollama. When a generated script failed, the agent sent the traceback back to the model for up to three corrections.',
      source: github + 'visionforge-ai/blob/main/legacy/README.md',
    },
  },
  {
    slug: 'taskpilot',
    title: 'TaskPilot',
    category: 'Browser automation',
    surface: 'network',
    color: '#5de5fa',
    summary:
      'A Chrome extension that finds movie showtimes and adjacent seats on BookMyShow after you approve the plan.',
    problem:
      '“Two seats tomorrow evening” leaves out the film, city and preferred cinema. The extension needs to ask for the missing details and keep track of the choices already made.',
    implementation: [
      'The React interface uses Gemini or OpenAI to extract booking preferences. A schema checks the result before the user reviews it.',
      'After approval, a Chrome service worker coordinates content scripts that check the city and date, filter showtimes and rank blocks of available seats.',
      'If the page layout is unfamiliar, the extension hands control back to the user. The user always handles checkout and payment.',
    ],
    path: ['Request', 'Validated preferences', 'User approval', 'Seat selection', 'Handoff'],
    lesson:
      'Separating language interpretation from browser actions lets me test tricky cases like a sold-out row or a time window that crosses noon without calling a model.',
    stack: ['TypeScript', 'React', 'Vite', 'Chrome Extensions', 'Gemini', 'OpenAI', 'Testing'],
    repo: github + 'Taskpilot',
  },
  {
    slug: 'sentinelai',
    title: 'SentinelAI',
    category: 'Applied machine learning',
    surface: 'lava',
    color: '#ffa287',
    summary:
      'A public safety prototype for examining suspicious messages and scanning banknotes in a browser.',
    problem:
      'A banknote scan and a suspicious text message need different kinds of evidence. The dashboard has to explain both to the person looking at the result.',
    implementation: [
      'React and TypeScript present camera feedback over WebSocket connections to FastAPI.',
      'OpenCV preprocesses frames for an EfficientNetB3 model. Kalman filtering tracks the note across frames.',
      'A separate pipeline uses TF-IDF, logistic regression and rules for 19 scam categories, with entity extraction and risk explanations.',
    ],
    path: ['Browser', 'FastAPI', 'Image or text pipeline', 'Dashboard'],
    lesson:
      'A prediction needs context. A visible tracking region or a highlighted entity gives the reader something concrete to inspect. This prototype is a screening tool.',
    stack: [
      'React',
      'TypeScript',
      'FastAPI',
      'Python',
      'WebSocket',
      'TensorFlow',
      'OpenCV',
      'SQLite',
      'scikit-learn',
      'Docker',
      'Machine learning',
      'Computer vision',
      'Deep learning',
    ],
    repo: github + 'SentinelAI',
    demo: 'https://sentinelai-frontend-nu.vercel.app/',
    image: ['sentinel-ui.webp', 'SentinelAI public safety application'],
  },
  {
    slug: 'riscv-pipeline-simulator',
    title: 'RISC-V Pipeline Simulator',
    category: 'Computer architecture',
    surface: 'dune',
    color: '#ffcd81',
    summary:
      'A five-stage CPU simulator that shows where a RISC-V program loses cycles to instruction dependencies and memory access.',
    problem:
      'Two programs with the same instruction count can finish many cycles apart. Our two-person team wanted to see which delays came from the pipeline and which came from memory.',
    implementation: [
      'We built the simulator in C++17. It follows each instruction through fetch, decode, execute, memory access and writeback.',
      'Configurable forwarding lets us compare the stalls caused by a dependency with and without a shortcut between stages.',
      'A separate trace mode replays recorded workloads through a translation lookaside buffer, page table and L1 data cache. It reports misses, page faults and cycle penalties.',
    ],
    path: ['Assembly', 'Instruction parser', 'Five-stage pipeline', 'Cycle and stall counts'],
    lesson:
      'A load followed immediately by an instruction that needs its result still costs a cycle with forwarding enabled. Seeing that stall in the trace made the timing constraint clear.',
    stack: ['C++', 'RISC-V', 'Computer architecture', 'Virtual memory', 'Make'],
    repo: github + 'riscv-pipeline-simulator-cache-virtualmemory',
  },
  {
    slug: 'chess-ai-agents',
    title: 'Chess AI Agents',
    category: 'Adversarial search',
    surface: 'marble',
    color: '#f5e2bd',
    summary:
      'Two chess agents that use the same board evaluation to compare alpha-beta pruning with SSS* search.',
    problem:
      'A chess position can have dozens of legal moves. Which branches should an agent explore first when it can only look a few moves ahead?',
    implementation: [
      'I wrote the agents and evaluation code on top of the gym-chess environment. Both agents score material, mobility, centre control, king safety and pawn structure.',
      'The alpha-beta agent searches depth first and skips branches that cannot improve the result. The SSS* agent uses a priority queue to choose which position to expand next.',
      'A command-line runner lets either agent play against the other or a random opponent at a chosen search depth.',
    ],
    path: ['Board position', 'Legal moves', 'Alpha-beta or SSS*', 'Position score', 'Chosen move'],
    lesson:
      'Sharing a scoring function makes the search order easier to study. A different move can then be traced back to the positions each agent explored.',
    stack: ['Python', 'Algorithms', 'Data structures', 'gym-chess', 'python-chess'],
    repo: github + 'Chess-using-AlphaBeta-SSSstar-agent',
  },
  {
    slug: 'tetris-agent',
    title: 'Tetris Agent',
    category: 'Heuristic search',
    surface: 'mosaic',
    color: '#fb99cf',
    summary:
      'A Python agent that tries different rotations and columns, then picks the placement that leaves the stack low and even.',
    problem:
      'A placement that looks good for the current piece can leave a steep gap for the next one. The agent needs a way to compare the boards that different moves would produce.',
    implementation: [
      'I built the agent on the gym-simpletetris environment. It tests four rotations and ten column targets on copies of the current game.',
      'The placement score penalises total column height and differences between neighbouring columns. The agent plays the best sequence of actions on the live board.',
      'I also explored expectimax in a separate search routine. Its chance step reuses the current board as an approximation. The main loop uses the placement score directly.',
    ],
    path: ['Board state', 'Candidate placements', 'Simulated boards', 'Height and roughness', 'Actions'],
    lesson:
      'A low stack can still be difficult to play on. Comparing neighbouring heights gives the agent a reason to avoid leaving a tall, narrow gap.',
    stack: ['Python', 'NumPy', 'Algorithms', 'OpenAI Gym', 'Expectimax'],
    repo: github + 'Tetris-Using-Expectimax-agent',
  },
  {
    slug: 'aqua-insights',
    title: 'Aqua Insights',
    category: 'Water quality',
    surface: 'ice',
    color: '#7bb1ff',
    summary:
      'A Flutter app that combines local water quality reports with quizzes and illustrated lessons for children.',
    problem:
      'A reading alone gives a resident little information about where an issue was observed or how to report it.',
    implementation: [
      'Our team built the mobile interface in Flutter and Dart. Residents can report issues with a location and supporting media.',
      'I helped design and build Kids Corner, where children learn about water quality through comics, quizzes and games.',
      'I also worked on the sanitation and treatment lessons, accessibility checks, testing and deployment.',
    ],
    path: ['Observation', 'Report', 'Location and severity', 'Community map'],
    lesson:
      'Keep observations and model estimates distinct. A photo or a prediction cannot establish that water is safe to drink.',
    stack: ['Flutter', 'Dart', 'Lottie', 'Accessibility', 'Testing'],
    repo: github + 'Aqua-Insights',
    image: ['aqua-photo-analysis.webp', 'Aqua Insights photo analysis view from the project repository'],
  },
  {
    slug: 'banking-system',
    title: 'Banking System',
    category: 'Desktop application',
    surface: 'gas',
    color: '#edb49b',
    summary:
      'A Java Swing simulation with separate customer and administrator workflows for banking requests.',
    problem:
      'Submitting a loan request and approving it are distinct responsibilities. A desktop application needs to show each role the right actions.',
    implementation: [
      'Java classes represent account and request state. Swing provides the desktop interface.',
      'Customers register, view accounts and request credit cards or loans.',
      'An administrator reviews requests before approval. The simulation includes a PIN check for credit card balances.',
    ],
    path: ['Swing interface', 'Account roles', 'Requests', 'Admin review'],
    lesson:
      'Representing a pending request explicitly makes the approval process easier to test. The application is a classroom simulation for use with fictional data.',
    stack: ['Java', 'Swing', 'OOP'],
    repo: github + 'BankingSystem-Project',
  },
];
