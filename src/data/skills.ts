import { projects } from './projects';
export const skills: { group: string; items: string[] }[] = [
  { group: 'Programming', items: ['Python', 'JavaScript', 'TypeScript', 'Java', 'C++', 'C', 'SQL', 'Dart'] },
  { group: 'Frontend', items: ['React', 'Next.js', 'HTML', 'CSS', 'Vite', 'AJAX', 'Flutter'] },
  { group: 'Backend', items: ['FastAPI', 'Node.js', 'Express.js', 'REST APIs', 'WebSocket', 'HTTP'] },
  { group: 'Databases', items: ['SQLite', 'MySQL', 'PostgreSQL', 'Chroma', 'NoSQL'] },
  {
    group: 'AI & ML',
    items: [
      'RAG',
      'Computer vision',
      'Machine learning',
      'Deep learning',
      'PyTorch',
      'TensorFlow',
      'OpenCV',
      'scikit-learn',
    ],
  },
  { group: 'Developer tools', items: ['Docker', 'Git', 'GitHub', 'Linux', 'Vercel', 'Testing'] },
  {
    group: 'CS fundamentals',
    items: [
      'OOP',
      'Data structures',
      'Algorithms',
      'Operating systems',
      'Computer networks',
      'Software engineering',
      'Computer architecture',
      'Virtual memory',
    ],
  },
];
export function related(skill: string) {
  return projects.filter(
    (p) =>
      p.stack.includes(skill) ||
      (skill === 'SQL' && p.stack.includes('SQLite')) ||
      ['GitHub', 'Git', 'Software engineering'].includes(skill),
  );
}
