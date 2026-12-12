'use client';
import { Component, lazy, Suspense, useEffect, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { Mark } from '@/components/Common';
import { choices, setQuality, useExperience, update, flight } from '@/lib/experience';

const Canvas = lazy(() => import('./Universe'));
class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    update({ mode: 'unavailable' });
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Loader() {
  const [completed, set] = useState(0);
  useEffect(() => {
    let live = true;
    const end = () => {
      if (live) set(2);
    };
    const ready = () => {
      if (live) set((n) => Math.min(n + 1, 2));
    };
    const img = document.querySelector<HTMLImageElement>('.matte img');
    try {
      if (
        sessionStorage.getItem('landed') ||
        window.location.hash ||
        matchMedia('(prefers-reduced-motion: reduce)').matches
      ) {
        queueMicrotask(end);
        return;
      }
    } catch {}
    const timeout = setTimeout(end, 2600);
    Promise.all([
      document.fonts.ready.then(ready),
      (img?.decode() ?? Promise.resolve()).then(ready, ready),
    ]).then(() => {
      try {
        sessionStorage.setItem('landed', '1');
      } catch {}
    });
    return () => {
      live = false;
      clearTimeout(timeout);
    };
  }, []);
  return completed < 2 ? (
    <div className="boot" role="status">
      <Mark />
      <strong>Beyond the Horizon</strong>
      <span>Initializing exploration system</span>
      <progress value={completed} max={2} />
    </div>
  ) : null;
}
export default function Experience() {
  const mode = useExperience((s) => s.mode);
  const paused = useExperience((s) => s.paused);
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let supported: boolean | undefined;
    let frame = 0;
    try {
      setQuality(choices.find((q) => q === localStorage.getItem('horizon-quality')) ?? 'Auto');
    } catch {
      setQuality('Auto');
    }
    const change = () => {
      if (reduced.matches) {
        update({ mode: 'reduced' });
        return;
      }
      if (supported === undefined) {
        try {
          const probe = document.createElement('canvas').getContext('webgl2');
          supported = !!probe;
          probe?.getExtension('WEBGL_lose_context')?.loseContext();
        } catch {
          supported = false;
        }
      }
      update({ mode: supported ? 'live' : 'unavailable' });
    };
    // Let the browser paint the static page before asking the driver for WebGL.
    frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(change);
    });
    reduced.addEventListener('change', change);
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', change);
      flight.render = null;
    };
  }, []);
  useEffect(() => {
    if (mode === 'loading') return;
    let disposed = false,
      release: (() => void) | undefined;
    const animate = !paused && mode !== 'reduced';
    document.documentElement.dataset.mode = paused ? 'still' : mode;
    import('./conductor')
      .then(({ conduct }) => {
        if (!disposed) release = conduct(animate);
      })
      .catch(() => {
        document.documentElement.dataset.mode = 'still';
      });
    return () => {
      disposed = true;
      release?.();
      delete document.documentElement.dataset.mode;
    };
  }, [mode, paused]);
  return (
    <>
      <div className="cosmos" aria-hidden>
        <div className="matte">
          <picture>
            <source media="(max-width: 700px)" srcSet="/space/horizon-sm.webp" />
            <Image
              unoptimized
              src="/space/horizon.webp"
              width={1672}
              height={941}
              alt=""
              onError={(e) => (e.currentTarget.dataset.failed = 'true')}
              fetchPriority="high"
              loading="eager"
            />
          </picture>
        </div>
        {mode === 'live' && !paused && (
          <Boundary>
            <Suspense fallback={null}>
              <Canvas />
            </Suspense>
          </Boundary>
        )}
      </div>
      <Loader />
    </>
  );
}
