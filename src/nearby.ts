import { createHash } from 'node:crypto';
import { getPath, type Language } from './i18n';
import catalog from './data/nearby.tsv?raw';
import localPhotos from './data/local-photos.json';
import highlights from './data/nearby-highlights.tsv?raw';
import editorial from './data/nearby-guide.tsv?raw';
import visitorFacts from './data/nearby-facts.tsv?raw';

const localPhotoSlugs = new Set(localPhotos);
const languages = { id: 0, en: 1, zh: 2 };
const factsBySlug = new Map(visitorFacts.trim().split('\n').map((line) => {
  const [slug, source, operator, ...details] = line.split('|');
  return [slug, { source, operator, details }] as const;
}));

const guideBySlug = new Map(editorial.trim().split('\n').map((line) => {
  const [slug, ...copy] = line.split('|');
  return [slug, copy] as const;
}));

const highlightsBySlug = new Map(highlights.trim().split('\n').map((line) => {
  const [slug, ...copy] = line.split('|');
  return [slug, copy] as const;
}));

export const places = catalog.trim().split('\n').map((line, index) => {
  const [slug, id, en, zh, address, file, ...summaries] = line.split('|');
  const hash = createHash('md5').update(file).digest('hex');
  const filename = encodeURIComponent(file);
  const guide = guideBySlug.get(slug);
  const highlight = highlightsBySlug.get(slug);
  if (!guide || !highlight) throw new Error(`Missing visitor guide for ${slug}`);
  const region = address.includes('Klaten') || address.includes('Magelang') ? 'Jawa Tengah' : 'Daerah Istimewa Yogyakarta';
  return {
    slug,
    name: { id, en, zh },
    address,
    region,
    // Wikimedia original file paths are organized by the first two filename hash digits.
    image: localPhotoSlugs.has(slug)
      ? `/media/nearby/${slug}.webp`
      : `https://upload.wikimedia.org/wikipedia/commons/${hash[0]}/${hash.slice(0, 2)}/${filename}`,
    photoSource: `https://commons.wikimedia.org/wiki/File:${filename}`,
    group: index < 11 ? 0 : index < 21 ? 1 : index < 34 ? 2 : 3,
    summary: (lang: Language) => summaries[languages[lang]],
    guide: (lang: Language) => ({
      background: guide[languages[lang]],
      highlight: highlight[languages[lang]],
      tips: guide[3 + languages[lang]],
    }),
    facts: (lang: Language) => {
      const record = factsBySlug.get(slug);
      return {
        source: record?.source,
        operator: record?.operator,
        hours: record?.details[languages[lang]],
        fees: record?.details[3 + languages[lang]],
      };
    },
  };
});

export type Place = (typeof places)[number];
export const nearbyLabel = { id: 'Panduan sekitar Tugu Jogja', en: 'Places to visit near Tugu Jogja', zh: '日惹纪念碑周边景点' };

export function nearbyPath(lang: Language, slug?: string) {
  const home = getPath(lang).replace(/\/$/, '');
  return `${home}/${lang === 'id' ? 'sekitar' : 'nearby'}/${slug ? slug + '/' : ''}`;
}
