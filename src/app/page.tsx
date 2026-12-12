import Link from 'next/link';
import { ArrowRight, ArrowUp, FolderOpen } from 'lucide-react';
import { person, journey, codingMilestone } from '@/data/portfolio';
import { base, pageMeta } from '@/lib/site';
import { Mark, Resume, Kicker, External } from '@/components/Common';
import Navigation from '@/components/Navigation';
import Galaxy from '@/components/Galaxy';
import Constellation from '@/components/Constellation';
import Laboratory from '@/components/Laboratory';
import Connect from '@/components/Connect';
import Experience from '@/experience/Experience';

export const metadata = pageMeta(
  '/',
  'Karthik Goud | Beyond the Horizon',
  'Explore full-stack software, computer vision and machine learning projects by Karthik Goud, a Computer Science and Engineering student at IIT Tirupati.',
);
const structured = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: person.fullName,
  alternateName: person.name,
  url: base.href,
  email: person.email,
  sameAs: [person.github, person.linkedin, person.leetcode],
  affiliation: { '@type': 'CollegeOrUniversity', name: 'Indian Institute of Technology Tirupati' },
};
export default function Home() {
  return (
    <div className="experience">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, '\\u003c') }}
      />
      <Experience />
      <Navigation />
      <main id="main">
        <section id="home" className="hero chapter">
          <div className="identity">
            <p className="role">
              <span />
              {person.role}
            </p>
            <h1 aria-label={person.name}>
              {person.name.split(' ').map((word) => (
                <span aria-hidden key={word}>
                  {[...word.toUpperCase()].map((c, i) => (
                    <i key={i}>{c}</i>
                  ))}
                </span>
              ))}
            </h1>
            <p className="headline">{person.headline}</p>
            <p className="degree">
              {person.degree}
              <i />
              {person.college}
            </p>
            <div className="hero-actions">
              <a className="action primary magnetic" href="#about">
                Begin Exploration <ArrowRight size={19} />
              </a>
              <a className="action magnetic" href="#projects">
                <FolderOpen size={18} />
                View Projects
              </a>
            </div>
          </div>
        </section>
        <section id="about" className="chapter origin">
          <div className="copy">
            <Kicker number="01">The origin</Kicker>
            <h2>
              Every journey <br />
              begins with curiosity.
            </h2>
            <p className="intro">{person.intro}</p>
            <p>
              I’m {person.name}, a full-stack developer and AI & ML enthusiast studying {person.degree}{' '}
              at {person.college}.
            </p>
            <p>{person.mission}</p>
            <p>{person.approach}</p>
            <div className="flex gap-6 flex-wrap items-center">
              <Resume />
              <Link prefetch={false} className="external" href="/explore#education">
                Education ↗
              </Link>
            </div>
          </div>
          <div className="globe" data-anchor="earth" aria-hidden>
            <span className="poster-planet" />
          </div>
        </section>
        <Galaxy />
        <div className="passage" id="crossing" aria-hidden>
          <div className="pinned">
            <div className="singularity" />
          </div>
        </div>
        <Constellation />
        <section id="journey" className="chapter journey">
          <div>
            <Kicker number="04">The journey</Kicker>
            <h2>
              The destination <br />
              is only the beginning.
            </h2>
            <p>
              {codingMilestone} on{' '}
              <External href={person.leetcode}>LeetCode</External>
            </p>
            <Link prefetch={false} href="/explore#achievements" className="external">
              Achievements and leadership ↗
            </Link>
          </div>
          <ol>
            {journey.map(([date, title, description]) => (
              <li key={date}>
                <small>{date}</small>
                <h3>{title}</h3>
                <p>{description}</p>
              </li>
            ))}
          </ol>
        </section>
        <Laboratory />
        <section id="contact" className="chapter contact">
          <div>
            <Kicker number="06">The next frontier</Kicker>
            <h2>
              Let’s build something <br />
              beyond the ordinary.
            </h2>
            <p>{person.availability}</p>
            <Connect />
          </div>
          <div className="sun" aria-hidden />
          <footer>
            <a href="#home" className="brand">
              <Mark />
              Back to top <ArrowUp size={16} />
            </a>
            <span>Beyond the Horizon</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
