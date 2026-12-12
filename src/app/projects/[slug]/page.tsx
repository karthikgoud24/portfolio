import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { projects } from '@/data/projects';
import { SubHeader, External, Kicker } from '@/components/Common';
import ReturnLink from '@/components/ReturnLink';
import { pageMeta } from '@/lib/site';

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));
async function find({ params }: Props) {
  const { slug } = await params;
  return projects.find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await find(props);
  return { title: p.title, ...pageMeta('/projects/' + p.slug, p.title + ' | Karthik Goud', p.summary) };
}
export default async function CaseStudy(props: Props) {
  const p = await find(props),
    index = projects.indexOf(p);
  const next = projects[(index + 1) % projects.length];
  return (
    <>
      <SubHeader />
      <main id="main" className="reading study" style={{ '--accent': p.color } as React.CSSProperties}>
        <Suspense
          fallback={
            <Link prefetch={false} className="external" href="/#projects">
              ← Back to galaxy
            </Link>
          }
        >
          <ReturnLink />
        </Suspense>
        <header>
          <Kicker number={String(index + 1).padStart(2, '0')}>{p.category}</Kicker>
          <h1>{p.title}</h1>
          <p>{p.summary}</p>
          <div className="flex flex-wrap gap-8 mt-7">
            <External href={p.repo}>GitHub repository</External>
            {p.demo && <External href={p.demo}>Live demo</External>}
          </div>
        </header>
        {p.image && (
          <figure>
            <Image
              src={'/images/' + p.image[0]}
              alt={p.image[1]}
              width={1440}
              height={850}
              unoptimized
              loading="eager"
            />
            <figcaption>{p.image[1]}</figcaption>
          </figure>
        )}
        <section>
          <h2>The challenge</h2>
          <p>{p.problem}</p>
        </section>
        <section>
          <h2>Implementation</h2>
          <div>
            {p.implementation.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </section>
        {p.origin && (
          <section id={p.origin.id}>
            <h2>{p.origin.title}</h2>
            <div>
              <p>{p.origin.description}</p>
              <p><External href={p.origin.source}>Academic notes on GitHub</External></p>
            </div>
          </section>
        )}
        <section>
          <h2>Data flow</h2>
          <ol className="flow">
            {p.path.map((stage) => (
              <li key={stage}>{stage}</li>
            ))}
          </ol>
        </section>
        <section>
          <h2>Technology</h2>
          <p>{p.stack.join(' · ')}</p>
        </section>
        <section>
          <h2>Takeaway</h2>
          <p>{p.lesson}</p>
        </section>
        <footer className="flex flex-wrap justify-between gap-5">
          <Link prefetch={false} href="/#projects">
            ← Project galaxy
          </Link>
          <Link prefetch={false} href={'/projects/' + next.slug}>
            {next.title} →
          </Link>
        </footer>
      </main>
    </>
  );
}
