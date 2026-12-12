import { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { person } from '@/data/portfolio';
import { projects } from '@/data/projects';
import { skills } from '@/data/skills';
import { useExperience } from '@/lib/experience';

function trace(input: number[]) {
  const a = input.slice(),
    steps = [{ a: a.slice(), pair: -1 }];
  for (let end = a.length - 1; end > 0; end--) {
    let sorted = true;
    for (let i = 0; i < end; i++) {
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        sorted = false;
      }
      steps.push({ a: a.slice(), pair: i });
    }
    if (sorted) break;
  }
  return steps;
}
function Sort() {
  const [steps, reset] = useState(() => trace([6, 8, 3, 1, 2, 7, 5, 4]));
  const [step, set] = useState(0),
    [playing, toggle] = useState(false);
  const paused = useExperience((s) => s.paused);
  const stop = useReducedMotion() || paused;
  const last = step === steps.length - 1;
  useEffect(() => {
    if (!playing || last) return;
    const timer = setTimeout(() => set(step + 1), 320);
    return () => clearTimeout(timer);
  }, [playing, step, last]);
  const { a, pair } = steps[step];
  return (
    <>
      <p>Bubble sort compares adjacent values and swaps them when the larger one comes first.</p>
      <div className="bars">
        {a.map((n, i) => (
          <motion.span
            key={n}
            layout={!stop}
            transition={{ duration: 0.2 }}
            style={{ height: n * 11 + '%' }}
            data-lit={pair >= 0 && (i === pair || i === pair + 1)}
          >
            {n}
          </motion.span>
        ))}
      </div>
      <p>
        {last ? 'Sorted · ' : ''}
        {step} {step === 1 ? 'comparison' : 'comparisons'}
      </p>
      <div className="flex gap-3 flex-wrap mt-4">
        <button
          className="action primary"
          onClick={() => {
            if (last) set(0);
            toggle(last || !playing);
          }}
        >
          {last ? 'Replay' : playing ? 'Pause' : 'Run'}
        </button>
        <button
          className="action"
          disabled={last}
          onClick={() => {
            toggle(false);
            set(step + 1);
          }}
        >
          Step
        </button>
        <button
          className="action"
          onClick={() => {
            const values = a.slice();
            for (let i = values.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [values[i], values[j]] = [values[j], values[i]];
            }
            reset(trace(values));
            set(0);
            toggle(false);
          }}
        >
          Shuffle
        </button>
      </div>
    </>
  );
}
const commands: Record<string, React.ReactNode> = {
  about: person.name + ' · ' + person.mission,
  education: person.degree + ' · ' + person.college + ' · ' + person.dates,
  github: (
    <a href={person.github} target="_blank" rel="noreferrer">
      {person.github} ↗
    </a>
  ),
  resume: (
    <a download href={person.resume}>
      Download Resume ↓
    </a>
  ),
  projects: projects.map((p) => (
    <a key={p.slug} href={'/projects/' + p.slug}>
      {p.title} ↗{' '}
    </a>
  )),
  skills: skills.flatMap((s) => s.items).join(', '),
  help: 'help · about · projects · skills · education · github · resume · clear',
};
function Shell() {
  const [log, write] = useState<string[]>(['help']);
  const output = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (output.current) output.current.scrollTop = output.current.scrollHeight;
  }, [log]);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const field = e.currentTarget.elements.namedItem('command') as HTMLInputElement;
        const line = field.value.trim().toLowerCase();
        if (line) write(line === 'clear' ? [] : [...log.slice(-39), line]);
        field.value = '';
      }}
    >
      <div className="log" ref={output} role="log">
        {log.map((line, i) => (
          <p key={i}>
            $ {line}
            <br />
            {Object.hasOwn(commands, line) ? commands[line] : 'Unknown command. Type help.'}
          </p>
        ))}
      </div>
      <label className="flex items-center gap-2">
        ${' '}
        <input
          name="command"
          aria-label="Command"
          placeholder="Type help"
          autoComplete="off"
          maxLength={80}
        />
        <button className="action">Enter</button>
      </label>
    </form>
  );
}
export default function Experiments({ id }: { id: number }) {
  return id ? <Shell /> : <Sort />;
}
