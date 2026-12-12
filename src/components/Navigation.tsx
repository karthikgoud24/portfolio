'use client';
import Link from 'next/link';
import { useRef } from 'react';
import {
  SlidersHorizontal,
  LayoutGrid,
  ChevronDown,
  Menu,
  X,
  Pause,
  Play,
  ArrowDown,
} from 'lucide-react';
import { Brand, Resume } from './Common';
import { chapters } from '@/data/portfolio';
import { useExperience, choices, setQuality, update, presets } from '@/lib/experience';

export default function Navigation() {
  const { chapter, quality, mode, level, paused } = useExperience();
  const menu = useRef<HTMLDialogElement>(null),
    options = useRef<HTMLDialogElement>(null);
  const graphics = mode === 'reduced' || paused ? 'Still' : mode === 'unavailable' ? '2D' : quality;
  const links = chapters.map(([id, name], i) => (
    <a
      key={id}
      href={'#' + id}
      aria-current={i === chapter ? 'location' : undefined}
      onClick={() => menu.current?.close()}
    >
      {name}
    </a>
  ));
  return (
    <>
      <header className="topbar fixed-top">
        <Brand />
        <nav aria-label="Primary" className="primary-nav">
          {links.filter((_, i) => i !== 5)}
        </nav>
        <div className="tools">
          <Link href="/explore" prefetch={false} className="action switch">
            <LayoutGrid size={16} aria-hidden />
            Quick Explore
          </Link>
          <Resume compact />
          <button
            className="circle menu"
            aria-label="Open navigation"
            onClick={(e) => {
              e.currentTarget.focus();
              menu.current?.showModal();
            }}
          >
            <Menu />
          </button>
        </div>
      </header>
      <nav className="rail" aria-label="Chapters">
        {chapters.map(([id, name], i) => (
          <a
            key={id}
            aria-label={name}
            href={'#' + id}
            aria-current={i === chapter ? 'location' : undefined}
          >
            <span>{name}</span>
          </a>
        ))}
      </nav>
      <div className="hud">
        <div className="locator">
          <b>0{chapter + 1}</b>
          <span className="track">
            <i />
          </span>
          <span>07</span>
          <em>{chapters[chapter][2]}</em>
        </div>
        {chapter === 0 && (
          <a href="#about" className="scroll-cue">
            <span className="mouse">
              <ArrowDown size={13} />
            </span>
            Scroll to explore
          </a>
        )}
        <button
          className="settings"
          aria-label={'Graphics settings · ' + graphics}
          onClick={(e) => {
            e.currentTarget.focus();
            options.current?.showModal();
          }}
        >
          <SlidersHorizontal size={16} /> <span>Graphics</span> <b>{graphics}</b>{' '}
          <ChevronDown size={14} />
        </button>
      </div>
      <dialog ref={menu} aria-label="Navigation" data-lenis-prevent>
        <button
          className="circle close"
          aria-label="Close navigation"
          onClick={() => menu.current?.close()}
        >
          <X />
        </button>
        <p className="kicker">Beyond the Horizon</p>
        <nav>{links}</nav>
        <Resume />
      </dialog>
      <dialog ref={options} aria-labelledby="graphics-heading" data-lenis-prevent>
        <button
          className="circle close"
          aria-label="Close settings"
          onClick={() => options.current?.close()}
        >
          <X />
        </button>
        <h2 id="graphics-heading">Graphics</h2>
        <p className="muted">
          {mode === 'reduced'
            ? 'Using your system’s reduced motion preference.'
            : mode === 'unavailable'
              ? '3D is unavailable. Still artwork is active.'
              : paused
                ? 'Motion paused.'
                : quality === 'Auto'
                  ? 'Adaptive quality · ' + presets[level]
                  : quality + ' quality'}
        </p>
        <div className="presets">
          {choices.map((q) => (
            <button key={q} aria-label={q} aria-pressed={q === quality} onClick={() => setQuality(q)}>
              {q}
            </button>
          ))}
        </div>
        {mode !== 'reduced' && (
          <button className="action" onClick={() => update({ paused: !paused })}>
            {paused ? <Play /> : <Pause />}
            {paused ? 'Resume motion' : 'Pause motion'}
          </button>
        )}
        {mode === 'unavailable' && (
          <button onClick={() => location.reload()} className="action">
            Retry 3D
          </button>
        )}
      </dialog>
    </>
  );
}
