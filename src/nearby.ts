import { createHash } from 'node:crypto';
import { getPath, type Language } from './i18n';
import catalog from './data/nearby.tsv?raw';
import visitorFacts from './data/nearby-facts.tsv?raw';

const languages = { id: 0, en: 1, zh: 2 };
const factsBySlug = new Map(visitorFacts.trim().split('\n').map((line) => {
  const [slug, source, operator, ...details] = line.split('|');
  return [slug, { source, operator, details }] as const;
}));

export const places = catalog.trim().split('\n').map((line, index) => {
  const [slug, id, en, zh, address, file, ...summaries] = line.split('|');
  const hash = createHash('md5').update(file).digest('hex');
  const filename = encodeURIComponent(file);
  return {
    slug,
    name: { id, en, zh },
    address,
    // Wikimedia original file paths are organized by the first two filename hash digits.
    image: `https://upload.wikimedia.org/wikipedia/commons/${hash[0]}/${hash.slice(0, 2)}/${filename}`,
    photoSource: `https://commons.wikimedia.org/wiki/File:${filename}`,
    group: index < 11 ? 0 : index < 21 ? 1 : index < 34 ? 2 : 3,
    summary: (lang: Language) => summaries[languages[lang]],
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
