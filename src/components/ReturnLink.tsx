'use client';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
export default function ReturnLink() {
  const quick = useSearchParams().get('from') === 'explore';
  return (
    <Link prefetch={false} className="external" href={quick ? '/explore#projects' : '/#projects'}>
      ← {quick ? 'Back to projects' : 'Back to galaxy'}
    </Link>
  );
}
