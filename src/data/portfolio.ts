export const person = {
  name: 'Karthik Goud',
  fullName: 'G Karthik Goud',
  role: 'Software Engineer',
  interests: 'Full-Stack Developer | AI & ML Enthusiast',
  headline: 'Engineering Beyond the Horizon.',
  intro: 'Exploring the intersection of code, intelligence and imagination.',
  mission:
    'I build intelligent systems, solve complex engineering problems and transform ideas into meaningful digital experiences.',
  approach:
    'I like to start with a small, testable question. Can a camera recognise a banknote? Where does a processor lose cycles? Then I build the tools that let someone else see the answer.',
  email: 'cs24b011@iittp.ac.in',
  phone: '+91 90007 40892',
  resume: '/Karthik-Goud-Resume.pdf',
  github: 'https://github.com/karthikgoud24',
  linkedin: 'https://linkedin.com/in/karthikgoud24',
  leetcode: 'https://leetcode.com/u/_karthikgoud_24/',
  college: 'IIT Tirupati',
  degree: 'Computer Science & Engineering',
  dates: '2024 – 2028',
  availability: 'Open to software engineering internships.',
} as const;

export const chapters = [
  ['home', 'Home', 'Arrival'],
  ['about', 'About', 'The Origin'],
  ['projects', 'Projects', 'Project Galaxy'],
  ['skills', 'Skills', 'Constellation'],
  ['journey', 'Journey', 'The Journey'],
  ['laboratory', 'Laboratory', 'Laboratory'],
  ['contact', 'Contact', 'The Next Frontier'],
] as const;

export const education = [
  [person.dates, 'B.Tech · ' + person.degree, 'Indian Institute of Technology Tirupati · 7.78 CGPA'],
  ['2024', 'Senior secondary', 'TSBIE, Hyderabad · 97.8%'],
  ['2022', 'Secondary', 'SSC Board, Telangana · 9.7 GPA'],
] as const;
export const codingMilestone = '500+ data structures and algorithms problems solved';
export const achievements = [
  codingMilestone + ' on LeetCode',
  'Amazon ML Summer School 2026',
  'All India Rank 7,811 in JEE Advanced 2024',
  'Game Development on Sustainable Development certification, 2024',
] as const;
export const roles = [
  'Coordinator, Tirutsava Event Management',
  'Co-Coordinator, Aranya Club',
  'Core Member, Chaturanga Club',
  'Sports and Cultural Councils, August 2025 – May 2026',
  'Tirutsava Event Management and Marketing Committee, December 2025 – February 2026',
] as const;
export const journey = [
  ['2022', 'Secondary school', education[2][2]],
  [
    '2024',
    'IIT Tirupati',
    'Scored 97.8% in Class XII, ranked 7,811 in JEE Advanced and began a B.Tech in Computer Science and Engineering.',
  ],
  [
    '2025',
    'From desktop to the web',
    'Built a Java Swing banking simulation and worked with a team on NeoGarden Enhanced. Joined the Sports and Cultural Councils at IIT Tirupati.',
  ],
  [
    '2026',
    'Systems and machine learning',
    'Co-built a RISC-V pipeline simulator, wrote search agents for chess and Tetris, worked on SentinelAI and completed Amazon ML Summer School.',
  ],
  ['Dec 2026', 'Automation and local AI', 'Published DocuMerge, TaskPilot and VisionForge AI on GitHub.'],
  ['2028', 'Expected graduation', 'B.Tech in Computer Science and Engineering, IIT Tirupati.'],
] as const;
