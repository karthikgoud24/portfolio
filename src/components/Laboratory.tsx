'use client';
import { useRef, useState, lazy, Suspense } from 'react';
import { Terminal, ChartNoAxesColumn, ArrowUpRight, X } from 'lucide-react';
import { Kicker } from './Common';
const Experiments = lazy(() => import('./Experiments'));
const demos = ['Sorting visualizer', 'Portfolio terminal'];
export default function Laboratory() {
  const modal = useRef<HTMLDialogElement>(null);
  const [id, set] = useState<number | null>(null);
  return (
    <section id="laboratory" className="chapter lab">
      <div>
        <Kicker number="05">The laboratory</Kicker>
        <h2>
          Where curiosity <br />
          becomes creation.
        </h2>
        {demos.map((title, i) => (
          <button
            className="demo"
            key={title}
            onClick={(e) => {
              e.currentTarget.focus();
              set(i);
              modal.current?.showModal();
            }}
          >
            {i ? <Terminal /> : <ChartNoAxesColumn />}
            {title}
            <ArrowUpRight />
          </button>
        ))}
      </div>
      <div className="station" data-anchor="station" aria-hidden>
        <div className="station-fallback">✧</div>
      </div>
      <dialog
        ref={modal}
        onClose={() => set(null)}
        data-lenis-prevent
        aria-label={id !== null ? demos[id] : 'Experiment'}
      >
        <button
          className="circle close"
          aria-label="Close experiment"
          onClick={() => modal.current?.close()}
        >
          <X />
        </button>
        {id !== null && (
          <>
            <h2>{demos[id]}</h2>
            <Suspense fallback={<p>Opening experiment…</p>}>
              <Experiments id={id} />
            </Suspense>
          </>
        )}
      </dialog>
    </section>
  );
}
