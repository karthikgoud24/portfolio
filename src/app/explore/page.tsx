import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { pageMeta } from '@/lib/site';
import { person, education, roles, achievements } from '@/data/portfolio';
import { projects } from '@/data/projects';
import { skills } from '@/data/skills';
import { SubHeader, External, Resume } from '@/components/Common';
import Connect from '@/components/Connect';

export const metadata = {
  title: 'Quick Explore',
  ...pageMeta(
    '/explore',
    'Karthik Goud | Quick Explore',
    'Projects, résumé, technical skills, education, achievements and contact information for Karthik Goud.',
  ),
};
export default function Explore() {
  return (
    <>
      <SubHeader quick />
      <main id="main" className="reading quick">
        <header>
          <p className="kicker">{person.role}</p>
          <h1>{person.name}</h1>
          <p>{person.interests}</p>
          <nav aria-label="Quick navigation" className="flex flex-wrap gap-x-6 gap-y-2 items-center">
            {['About', 'Projects', 'Skills', 'Education', 'Achievements', 'Contact'].map((s) => (
              <a key={s} href={'#' + s.toLowerCase()}>
                {s}
              </a>
            ))}
            <Resume />
          </nav>
        </header>
        <section id="about">
          <h2>About</h2>
          <div>
            <p>
              I study {person.degree} at {person.college}. {person.mission}
            </p>
            <p>{person.approach}</p>
          </div>
        </section>
        <section id="projects">
          <h2>Projects</h2>
          <div>
            {projects.map((p) => (
              <article key={p.slug}>
                <h3>
                  <Link prefetch={false} href={'/projects/' + p.slug + '?from=explore'}>
                    {p.title} <ArrowUpRight size={20} />
                  </Link>
                </h3>
                <p>{p.summary}</p>
                <small>{p.stack.join(' / ')}</small>
                <div className="flex gap-6 mt-3">
                  <External href={p.repo}>
                    {p.slug === 'rag-agent' ? 'Academic notes' : 'GitHub'}
                  </External>
                  {p.demo && <External href={p.demo}>Live demo</External>}
                </div>
              </article>
            ))}
          </div>
        </section>
        <section id="skills">
          <h2>Skills</h2>
          <dl>
            {skills.map((s) => (
              <div key={s.group}>
                <dt>{s.group}</dt>
                <dd>{s.items.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section id="education">
          <h2>Education</h2>
          <div>
            {education.map(([year, title, sub]) => (
              <article key={year}>
                <small>{year}</small>
                <h3>{title}</h3>
                <p>{sub}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="achievements">
          <h2>Achievements</h2>
          <div>
            <ul>
              {achievements.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <External href={person.leetcode}>LeetCode</External>
          </div>
        </section>
        <section>
          <h2>On campus</h2>
          <ul>
            {roles.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>
        <section id="contact">
          <h2>Contact</h2>
          <div>
            <p>{person.availability}</p>
            <Connect />
            <a className="external" href={'tel:' + person.phone.replaceAll(' ', '')}>
              {person.phone}
            </a>
          </div>
        </section>
        <a href="#main" className="action">
          Back to top ↑
        </a>
      </main>
    </>
  );
}
