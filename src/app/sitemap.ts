import { base } from '@/lib/site';
import { projects } from '@/data/projects';
export default function sitemap() {
  return ['/', '/explore', ...projects.map((p) => '/projects/' + p.slug)].map((path) => ({
    url: new URL(path, base).href,
  }));
}
