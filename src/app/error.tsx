'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="main" className="reading">
      <h1>Unable to load this page.</h1>
      <button className="action" onClick={reset}>
        Try again
      </button>{' '}
      <a href="/explore">Quick Explore</a>
    </main>
  );
}
