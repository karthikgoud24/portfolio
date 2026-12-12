import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { person } from '@/data/portfolio';
import { base } from '@/lib/site';
import './globals.css';

const body = localFont({
  src: '../../assets/fonts/geist-latin.woff2',
  weight: '100 900',
  variable: '--geist',
});
const heading = localFont({
  src: '../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',
  weight: '300 700',
  variable: '--space',
});
const mono = localFont({
  src: '../../node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2',
  weight: '400',
  variable: '--mono',
});
export const metadata: Metadata = {
  metadataBase: base,
  title: { default: 'Karthik Goud | Beyond the Horizon', template: '%s · Karthik Goud' },
  description:
    'Explore software engineering, AI and full-stack projects by Karthik Goud, a Computer Science and Engineering student at IIT Tirupati.',
  authors: [{ name: person.name }],
  twitter: { card: 'summary_large_image' },
};
export const viewport: Viewport = { themeColor: '#03040A', viewportFit: 'cover' };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={[body.variable, heading.variable, mono.variable].join(' ')}>
      <body>
        <a href="#main" className="skip" tabIndex={0}>
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
