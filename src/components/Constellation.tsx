'use client';
import { useState } from 'react';
import Link from 'next/link';
import { skills, related } from '@/data/skills';
import { Kicker } from './Common';
const stars = [
  [17, 36],
  [45, 15],
  [78, 26],
  [84, 62],
  [49, 44],
  [61, 81],
  [27, 78],
  [13, 60],
];
export default function Constellation() {
  const [group, select] = useState(0);
  const [index, focus] = useState(0);
  const list = skills[group].items;
  const name = list[index],
    results = related(name);
  return (
    <section id="skills" className="chapter knowledge" aria-labelledby="knowledge">
      <div>
        <Kicker number="03">The knowledge constellation</Kicker>
        <h2 id="knowledge">
          Connections <br />
          create intelligence.
        </h2>
        <div className="skill-tabs">
          {skills.map(({ group: title }, i) => (
            <button
              key={title}
              aria-pressed={i === group}
              onClick={() => {
                select(i);
                focus(0);
              }}
            >
              {title}
            </button>
          ))}
        </div>
      </div>
      <div className="chart">
        <div className="constellation" key={group}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <polyline
              pathLength="1"
              points={stars
                .slice(0, list.length)
                .map((point) => point.join(','))
                .join(' ')}
            />
            <path
              d={`M${stars[0]} L${stars[4]} L${stars[1]} M${stars[4]} L${stars[2]}`}
              pathLength="1"
            />
          </svg>
          {list.map((s, i) => (
            <button
              key={s}
              style={
                {
                  left: stars[i][0] + '%',
                  top: stars[i][1] + '%',
                  '--depth': (i % 3) * 15 + 1 + 'px',
                } as React.CSSProperties
              }
              onClick={() => focus(i)}
              aria-pressed={index === i}
            >
              <i />
              {s}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="related">
          <h3>{name}</h3>
          {results.length ? (
            results.map((p) => (
              <Link prefetch={false} key={p.slug} href={'/projects/' + p.slug}>
                {p.title} ↗
              </Link>
            ))
          ) : (
            <span>Listed in my résumé under {skills[group].group.toLowerCase()}.</span>
          )}
        </div>
      </div>
      <details className="all-skills">
        <summary>View all skills</summary>
        {skills.map((s) => (
          <p key={s.group}>
            <strong>{s.group}</strong> · {s.items.join(', ')}
          </p>
        ))}
      </details>
    </section>
  );
}
