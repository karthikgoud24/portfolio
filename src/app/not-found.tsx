import Link from 'next/link';
export default function Missing() {
  return (
    <main id="main" className="reading">
      <h1>Page not found</h1>
      <Link href="/explore" className="action primary">
        Quick Explore
      </Link>
    </main>
  );
}
