'use client';
import { useState } from 'react';
import { Copy, Check, Mail } from 'lucide-react';
import { person } from '@/data/portfolio';
import { External, Resume } from './Common';

export default function Connect() {
  const [status, set] = useState('');
  async function copy() {
    try {
      await navigator.clipboard.writeText(person.email);
      set('Email copied');
    } catch {
      set('Select the address to copy it manually.');
    }
  }
  return (
    <div className="connect">
      <div className="flex items-center gap-4">
        <a className="mail" href={'mailto:' + person.email}>
          <Mail aria-hidden />
          {person.email}
        </a>
        <button type="button" className="circle" onClick={copy} aria-label="Copy email">
          {status === 'Email copied' ? <Check /> : <Copy />}
        </button>
      </div>
      <div role="status">{status}</div>
      <div className="flex flex-wrap items-center gap-x-7 gap-y-4">
        <External href={person.github}>GitHub</External>
        <External href={person.linkedin}>LinkedIn</External>
        <Resume />
      </div>
    </div>
  );
}
