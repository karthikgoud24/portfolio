import { person } from './portfolio';

export interface Project {
  slug: string;
  title: string;
  category: string;
  color: string;
  surface: 'metal' | 'garden' | 'crystal' | 'network' | 'lava' | 'dune' | 'ice' | 'gas';
  summary: string;
  problem: string;
  implementation: string[];
  path: string[];
  lesson: string;
  stack: string[];
  repo: string;
  demo?: string;
  image?: [string, string];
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
      'Our five-person team built a grid canvas that redraws the garden when a plant is placed or removed.',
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
  },
  {
    slug: 'rag-agent',
    title: 'RAG Agent',
    category: 'Retrieval & generation',
    surface: 'network',
    color: '#5de5fa',
    summary:
      'The academic precursor to VisionForge AI retrieves documentation and uses local models to write and correct computer vision scripts.',
    problem:
      'A single request can span several libraries. The model needs the right API references for each step and a way to respond to execution errors.',
    implementation: [
      'The original Python agent reads local or HTTP documentation, including PDF, HTML and plain text. It splits the documents into chunks and embeds them with nomic-embed-text in an ephemeral Chroma index.',
      'Clause-based queries retrieve relevant passages. A local coding model served by Ollama uses those references to generate Python.',
      'The agent runs the saved script in a subprocess and returns a traceback to the model on failure. It allows up to three corrections. The public repository documents this experiment in its academic notes.',
    ],
    path: ['Documents', 'Nomic embeddings', 'Chroma retrieval', 'Ollama', 'Python + feedback'],
    lesson:
      'The recorded tasks all ran on the first attempt. Testing the correction loop therefore needs a separate experiment that deliberately triggers a failure.',
    stack: ['Python', 'RAG', 'Ollama', 'Chroma', 'PyTorch', 'OpenCV', 'Computer vision'],
    repo: github + 'visionforge-ai/blob/main/legacy/README.md',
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
    slug: 'energymap',
    title: 'EnergyMap',
    category: 'Developer tooling',
    surface: 'dune',
    color: '#ffcd81',
    summary:
      'Connect Python test execution with hardware energy readings and explore estimates by module.',
    problem:
      'A machine reports energy for an entire run. That total gives a developer little guidance about which dependency to inspect first.',
    implementation: [
      'Run test cases while reading hardware energy counters through RAPL.',
      'Use execution traces and static analysis of the Python syntax tree to map tests to modules.',
      'Aggregate statistics through FastAPI and explore the hierarchy in a React dashboard.',
    ],
    path: ['Tests + RAPL', 'Module mapping', 'FastAPI', 'React hierarchy'],
    lesson:
      'Module attribution depends on which tests exercise a dependency. Keeping the test mapping visible helps explain how an estimate was derived.',
    stack: ['Python', 'FastAPI', 'React', 'JavaScript', 'REST APIs', 'Testing', 'Linux'],
    repo: github + 'EnergyMap',
  },
  {
    slug: 'aqua-insights',
    title: 'Aqua Insights',
    category: 'Water quality',
    surface: 'ice',
    color: '#7bb1ff',
    summary:
      'A team project that brings water quality reports, visual analysis and a community map into one interface.',
    problem:
      'A reading alone gives a resident little information about where an issue was observed or how to report it.',
    implementation: [
      'The reporting flow collects a location, severity and supporting media.',
      'The map groups reports by severity, with filters for category and date.',
      'The analysis work explores water quality datasets with Python plots and a potability model.',
    ],
    path: ['Observation', 'Report', 'Location and severity', 'Community map'],
    lesson:
      'Keep observations and model estimates distinct. A photo or a prediction cannot establish that water is safe to drink.',
    stack: ['Python', 'NumPy', 'Pandas', 'scikit-learn', 'Machine learning', 'Matplotlib'],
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
