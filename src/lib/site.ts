export const base = new URL(
  process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL
      : 'https://portfolio-iota-woad-65.vercel.app'),
);
export function pageMeta(path: string, title: string, description: string) {
  return {
    description,
    alternates: { canonical: path },
    openGraph: {
      url: path,
      title,
      description,
      images: [
        { url: '/preview.jpg', width: 1200, height: 630, alt: 'Karthik Goud — Beyond the Horizon' },
      ],
    },
  };
}
