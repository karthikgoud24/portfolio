'use client';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowUpRight, ArrowLeft, ArrowRight, List } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { projects } from '@/data/projects';
import { Kicker } from './Common';
import { selectWorld, hoverWorld, useExperience } from '@/lib/experience';

export default function Galaxy() {
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const timer = useRef<number>(0);
  const p = projects[active];
  // A swipe should leave the description paired with a planet still in view.
  useEffect(() => {
    const list = strip.current;
    if (!list) return;
    let idle = 0;
    const settle = () => {
      clearTimeout(idle);
      idle = window.setTimeout(() => {
        const items = [...list.children] as HTMLElement[];
        const inView = (item: HTMLElement) => {
          const x = item.offsetLeft + item.offsetWidth / 2 - list.scrollLeft;
          return x > 0 && x < list.clientWidth;
        };
        const first = items.findIndex(inView);
        if (first >= 0 && !inView(items[active])) {
          setActive(first);
          hoverWorld(first);
        }
      }, 130);
    };
    list.addEventListener('scroll', settle);
    return () => {
      clearTimeout(idle);
      list.removeEventListener('scroll', settle);
    };
  }, [active]);
  useEffect(
    () => () => {
      clearTimeout(timer.current);
      selectWorld(-1);
      hoverWorld(0);
    },
    [],
  );
  function choose(i: number, move = false) {
    setActive(i);
    hoverWorld(i);
    const scroller = strip.current;
    const item = scroller?.children[i] as HTMLElement;
    if (scroller && item && move) {
      const x = item.offsetLeft - scroller.scrollLeft;
      if (x >= 0 && x + item.offsetWidth <= scroller.clientWidth) return;
      const { mode, paused } = useExperience.getState();
      const reduced = mode !== 'live' || paused;
      scroller.scrollTo({
        left: item.offsetLeft - (scroller.offsetWidth - item.offsetWidth) / 2,
        behavior: reduced ? 'instant' : 'smooth',
      });
    }
  }
  function approach(e: MouseEvent<HTMLAnchorElement>, i: number) {
    if (
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      e.button !== 0 ||
      useExperience.getState().paused ||
      useExperience.getState().mode !== 'live'
    )
      return;
    e.preventDefault();
    clearTimeout(timer.current);
    choose(i, true);
    selectWorld(i);
    const destination = e.currentTarget.getAttribute('href')!;
    router.prefetch(destination);
    timer.current = window.setTimeout(() => {
      router.push(destination);
      selectWorld(-1);
    }, 620);
  }
  return (
    <section id="projects" className="chapter galaxy" aria-labelledby="worlds">
      <div className="section-head flex justify-between items-end gap-5">
        <div>
          <Kicker number="02">Worlds I have built</Kicker>
          <h2 id="worlds">
            Every project is a <br />
            universe of possibilities.
          </h2>
        </div>
        <Link prefetch={false} href="/explore#projects" className="action">
          <List size={17} />
          All projects
        </Link>
      </div>
      <div className="orbit-map">
        <div className="orbits" aria-hidden="true">
          <i />
          <i />
        </div>
        <div className="strip" ref={strip} data-lenis-prevent-touch>
          {projects.map((world, i) => (
            <Link
              className="world"
              key={world.slug}
              href={'/projects/' + world.slug}
              prefetch={false}
              style={{ '--tint': world.color } as React.CSSProperties}
              data-active={active === i}
              onMouseEnter={() => choose(i)}
              onFocus={(e) => choose(i, e.currentTarget.matches(':focus-visible'))}
              onClick={(e) => approach(e, i)}
              title="Open case study"
            >
              <div className="orbit-body" data-body={i}>
                <span className="poster-planet" />
                <i />
              </div>
              <h3>{world.title}</h3>
              <small>{world.category}</small>
            </Link>
          ))}
        </div>
      </div>
      <div className="project-foot">
        <div aria-live="polite">
          <p>{p.summary}</p>
          <Link
            prefetch={false}
            href={'/projects/' + p.slug}
            className="external"
            onClick={(e) => approach(e, active)}
          >
            View case study <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="project-buttons">
          <button
            className="circle"
            aria-label="Previous project"
            onClick={() => choose((active + projects.length - 1) % projects.length, true)}
          >
            <ArrowLeft />
          </button>
          <span>
            {String(active + 1).padStart(2, '0')} / {String(projects.length).padStart(2, '0')}
          </span>
          <button
            className="circle"
            aria-label="Next project"
            onClick={() => choose((active + 1) % projects.length, true)}
          >
            <ArrowRight />
          </button>
        </div>
      </div>
    </section>
  );
}
