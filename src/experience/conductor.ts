import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { flight, update, useExperience } from '@/lib/experience';

gsap.registerPlugin(ScrollTrigger);
export function conduct(animate: boolean) {
  const sections = Array.from(document.querySelectorAll<HTMLElement>('.chapter,.passage'));
  const root = document.documentElement;
  const fine = matchMedia('(pointer:fine)').matches;
  const lenis = animate && fine ? new Lenis({ lerp: 0.115, autoRaf: false, smoothWheel: true }) : null;
  const events = new AbortController(),
    signal = events.signal;
  let stops: number[] = [],
    prev = scrollY,
    last = performance.now(),
    height = 1;
  const matte = document.querySelector<HTMLElement>('.matte')!;
  const timeline = document.querySelector<HTMLElement>('.journey ol')!;
  const master = gsap.timeline({ paused: true });
  const path = { progress: 0 };
  master.to(path, { progress: 7, duration: 7, ease: 'none' });
  function read() {
    if (!stops.length) return;
    const y = Math.max(0, window.scrollY);
    let i = 0;
    while (i < 7 && y >= stops[i + 1]) i++;
    const local =
      i === 7 ? 0 : Math.min(1, Math.max(0, (y - stops[i]) / Math.max(1, stops[i + 1] - stops[i])));
    master.time(i + local);
    flight.progress = path.progress;
    const nearest = Math.round(path.progress);
    const chapter = nearest > 3 ? nearest - 1 : nearest === 3 ? 2 : nearest;
    if (root.dataset.chapter !== String(chapter)) root.dataset.chapter = String(chapter);
    if (useExperience.getState().chapter !== chapter) update({ chapter });
    root.style.setProperty('--progress', String(Math.min(1, y / height)));
    const t = Math.min(1, path.progress * 1.56);
    matte.style.opacity = String(1 - t * t * (3 - 2 * t));
    if (animate) matte.style.setProperty('--lift', (t * 9).toFixed(3) + '%');
    timeline.style.setProperty(
      '--path',
      Math.min(1, Math.max(0, (y + innerHeight * 0.75 - stops[5]) / timeline.offsetHeight)).toString(),
    );
    const now = performance.now();
    flight.velocity = Math.min(1, Math.abs(y - prev) / Math.max(16, now - last) / 4);
    prev = y;
    last = now;
  }
  function measure() {
    height = Math.max(1, root.scrollHeight - innerHeight);
    stops = sections.map((el) => Math.min(height, el.getBoundingClientRect().top + scrollY));
    read();
  }
  measure();
  const size = new ResizeObserver(() => {
    measure();
    ScrollTrigger.refresh();
  });
  sections.forEach((el) => size.observe(el));
  for (const type of ['scroll', 'pageshow', 'hashchange'])
    window.addEventListener(type, read, { passive: true, signal });
  window.addEventListener('resize', measure, { signal });
  lenis?.on('scroll', ScrollTrigger.update);
  function navigate(e: MouseEvent) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = (e.target as HTMLElement)?.closest('a');
    if (!link || link.pathname !== location.pathname || !link.hash || link.origin !== location.origin)
      return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target || link.hash === '#main') return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    const focus = () => {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    };
    if (lenis)
      lenis.scrollTo(target, {
        duration: Math.min(
          1.6,
          0.76 + (Math.abs(target.getBoundingClientRect().top) / innerHeight) * 0.14,
        ),
        onComplete: focus,
      });
    else {
      target.scrollIntoView({ behavior: animate ? 'smooth' : 'instant' });
      focus();
    }
  }
  document.addEventListener('click', navigate, { signal });
  const context = gsap.context(() => {
    if (!animate) return;
    if (scrollY < innerHeight * 0.3) {
      gsap.from('.identity h1 span', {
        yPercent: 18,
        stagger: 0.1,
        duration: 0.8,
        ease: 'power3.out',
        clearProps: 'transform',
      });
      gsap.from('.identity h1 i', {
        opacity: 0.12,
        stagger: 0.026,
        duration: 0.72,
        ease: 'power3.out',
        clearProps: 'all',
      });
    }
    for (const node of document.querySelectorAll('.chapter:not(.hero) h2')) {
      gsap.from(node, {
        y: 25,
        opacity: 0.3,
        clipPath: 'inset(0 0 35% 0)',
        duration: 0.8,
        ease: 'power3.out',
        clearProps: 'all',
        scrollTrigger: { trigger: node, start: 'top 94%', once: true },
      });
    }
    if (!fine) return;
    window.addEventListener(
      'pointermove',
      (e) => {
        flight.x = e.clientX / innerWidth - 0.5;
        flight.y = 0.5 - e.clientY / innerHeight;
      },
      { signal },
    );
    document.querySelectorAll<HTMLElement>('.magnetic').forEach((el) => {
      const x = gsap.quickTo(el, 'x', { duration: 0.4, ease: 'power3.out' }),
        y = gsap.quickTo(el, 'y', { duration: 0.4, ease: 'power3.out' });
      el.addEventListener(
        'pointermove',
        (e) => {
          const r = el.getBoundingClientRect();
          x((e.clientX - r.left - r.width / 2) * 0.07);
          y((e.clientY - r.top - r.height / 2) * 0.13);
        },
        { signal },
      );
      el.addEventListener(
        'pointerleave',
        () => {
          x(0);
          y(0);
        },
        { signal },
      );
    });
  });
  const tick = (time: number, ms: number) => {
    if (document.hidden) return;
    lenis?.raf(time * 1000);
    flight.velocity *= Math.exp(-ms * 0.005);
    flight.time += Math.min(ms / 1000, 0.05);
    flight.render?.(flight.time);
  };
  if (animate) gsap.ticker.add(tick);
  return () => {
    events.abort();
    size.disconnect();
    gsap.ticker.remove(tick);
    context.revert();
    master.kill();
    lenis?.destroy();
    delete root.dataset.chapter;
    root.style.removeProperty('--progress');
    matte.style.removeProperty('--lift');
    flight.x = flight.y = 0;
  };
}
