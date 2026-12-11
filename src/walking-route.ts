import { getPath, type Language } from './i18n';
import { nearbyPath, places } from './nearby';

export const walkSlug = 'tugu-malioboro-kraton';
export const walkTitle = {
  id: 'Jalan kaki dari Tugu Jogja ke Keraton lewat Malioboro',
  en: 'Tugu Jogja to the Royal Palace via Malioboro',
  zh: '日惹步行路线：纪念碑、马里奥波罗、贝林哈佐市场与王宫',
};

const stops = [
  { slug: '', name: { id: 'Tugu Jogja', en: 'Tugu Jogja Monument', zh: '日惹纪念碑' } },
  ...['malioboro', 'pasar-beringharjo', 'keraton-yogyakarta'].map((slug) => {
    const place = places.find((item) => item.slug === slug);
    if (!place) throw new Error(`Walking route stop missing: ${slug}`);
    return place;
  }),
];

export function walkingRoute(lang: Language) {
  return stops.map(({ slug, name }) => ({
    slug,
    name: name[lang],
    href: slug ? nearbyPath(lang, slug) : getPath(lang),
  }));
}

export const walkingMap = 'https://www.google.com/maps/dir/?' + new URLSearchParams({
  api: '1',
  origin: 'Tugu Jogja, Yogyakarta',
  waypoints: 'Jalan Malioboro, Yogyakarta|Pasar Beringharjo, Yogyakarta',
  destination: 'Kedhaton Keraton Yogyakarta, Jalan Rotowijayan, Yogyakarta',
  travelmode: 'walking',
});
