import { ArrowUpRight, Download } from 'lucide-react';
import Link from 'next/link';
import { person } from '@/data/portfolio';

export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 64 52" fill="none" aria-hidden="true">
      <path
        d="M12.8 29a19.2 19.2 0 0 1 36-12.2l-4.2 1.5a15.4 15.4 0 0 0-29.5 9.3zM51 23.5a19.2 19.2 0 0 1-35 13l4.4-1.7A15.4 15.4 0 0 0 49 25z"
        fill="currentColor"
      />
      <path d="M14 25C-13 46 36 22 48 15Q77 1 50 20C37 29-24 55 14 25" fill="currentColor" />
      <path d="M48 10l1.1-4.3L53 4.5 49.1 3 48 0l-1.2 3L43 4.5l3.8 1.2z" fill="#82e6ff" />
    </svg>
  );
}
export function Brand() {
  return (
    <Link prefetch={false} className="brand" href="/#home" aria-label="Beyond the Horizon home">
      <Mark />
      <span>
        Beyond the
        <br />
        Horizon
      </span>
    </Link>
  );
}
export function Resume({ compact = false }: { compact?: boolean }) {
  return (
    <a
      href={person.resume}
      className={compact ? 'circle resume' : 'action'}
      download
      aria-label="Download Resume"
      title="Download Resume"
    >
      <Download size={17} aria-hidden />
      {!compact && 'Download Resume'}
    </a>
  );
}
export function External({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a className="external" href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <ArrowUpRight size={16} aria-hidden />
    </a>
  );
}
export function Kicker({ number, children }: { number: string; children: React.ReactNode }) {
  return (
    <p className="kicker">
      <span>{number} /</span> {children}
    </p>
  );
}
export function SubHeader({ quick = false }: { quick?: boolean }) {
  return (
    <header className="topbar subhead">
      <Brand />
      <div className="tools">
        <Link prefetch={false} href={quick ? '/' : '/explore'} className="action">
          {quick ? 'Cinematic mode' : 'Quick Explore'}
        </Link>
        <Resume compact />
      </div>
    </header>
  );
}
