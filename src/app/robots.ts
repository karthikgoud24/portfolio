import { base } from '@/lib/site';
export default function robots() {
  return { rules: { userAgent: '*', allow: '/' }, sitemap: new URL('/sitemap.xml', base).href };
}
