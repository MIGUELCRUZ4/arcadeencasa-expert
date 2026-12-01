export type SiteSource = { title: string; url: string; type: 'ArcadeEnCasa' | 'Tienda'; content: string };
export type ProductCard = { name: string; url: string; image?: string; category?: string };
type WpItem = { id: number; link: string; title?: { rendered?: string }; excerpt?: { rendered?: string } };
type WooProduct = { id: number; name: string; permalink: string; short_description?: string; description?: string; categories?: { name: string }[]; images?: { src: string }[] };
export type CatalogStatus = { products: number; posts: number; pages: number; updatedAt: string };
export type Retrieval = { sources: SiteSource[]; products: ProductCard[]; context: string; catalog: CatalogStatus };
const SITE = 'https://arcadeencasa.es';
const STOPWORDS = new Set(('que como cual para por con sin una uno unos unas del las los este esta esto ese esa quiero necesito dime sobre entre mejor mejores puedo tengo hay tiene teneis vuestro vuestra vuestros nuestras nuestra nuestro donde dame saber estoy hace hacer mas ahora mismo directamente articulo producto productos modelo modelos enlace enlaces ficha tienda arcade casa opiniones analisis resena resenas funciona funcionar sirve usar jugar comprar compra compatibles compatible compatibilidad precio stock euros euro cuanto cuesta presupuesto hasta menos favor me mi si el en al es se un de la lo te ya tu muy ser son los las a y o the and for with from what which').split(' '));
export function normalize(value: string) { return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[‑–—]/g, '-'); }
export function stripHtml(value = '') { return value.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim(); }
export function safeSiteUrl(value: string) { try { const u = new URL(value); return u.protocol === 'https:' && u.hostname === 'arcadeencasa.es' && !u.username && !u.password; } catch { return false; } }
export function tokens(value: string) { return [...new Set(normalize(value).split(/[^a-z0-9+]+/).filter(w => w.length > 2 && !STOPWORDS.has(w)))].slice(0, 60); }
function contains(text: string, word: string) { return new RegExp(`(^|[^a-z0-9])${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(text); }
export function relevance(query: string, title: string, body: string) {
  const words = tokens(query), head = normalize(title), content = normalize(body);
  const identifiers = words.filter(w => /[a-z]/.test(w) && /\d/.test(w) && !/^(ps[1-5]|usb[23]?|2k|4k|8k|1080p)$/.test(w));
  if (identifiers.length && !identifiers.some(w => contains(head, w))) return 0;
  const hits = words.filter(w => contains(head, w)), bodyHits = words.filter(w => contains(content, w));
  if (!hits.length && bodyHits.length < 2) return 0;
  return hits.length * 12 + bodyHits.length * 2 + identifiers.filter(w => contains(head, w)).length * 60;
}
type Catalog = { expires: number; posts: WpItem[]; pages: WpItem[]; products: WooProduct[] };
let cache: Catalog | null = null, loading: Promise<Catalog> | null = null;
async function getResponse(url: string) {
  const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Catalog HTTP ${response.status}`);
  return response;
}
export async function fetchAllPages<T>(url: string): Promise<T[]> {
  const firstUrl = new URL(url); firstUrl.searchParams.set('page', '1');
  const first = await getResponse(firstUrl.toString());
  const pages = Number(first.headers.get('x-wp-totalpages'));
  if (!Number.isInteger(pages) || pages < 1 || pages > 50) throw new Error('catalog_pagination_unavailable');
  const data = await first.json() as T[];
  if (!Array.isArray(data)) throw new Error('catalog_invalid_page');
  for (let start = 2; start <= pages; start += 3) {
    const batch = await Promise.all(Array.from({ length: Math.min(3, pages - start + 1) }, async (_, i) => {
      const next = new URL(url); next.searchParams.set('page', String(start + i));
      const page = await (await getResponse(next.toString())).json() as T[];
      if (!Array.isArray(page)) throw new Error('catalog_invalid_page');
      return page;
    })); data.push(...batch.flat());
  }
  const totalHeader = first.headers.get('x-wp-total');
  if (totalHeader !== null && Number(totalHeader) !== data.length) throw new Error('catalog_count_changed_retry');
  return data;
}
async function getIndex(): Promise<Catalog> {
  if (cache && cache.expires > Date.now()) return cache;
  if (!loading) loading = (async () => {
    const [posts, pages, products] = await Promise.all([
      fetchAllPages<WpItem>(`${SITE}/wp-json/wp/v2/posts?per_page=100&status=publish&_fields=id,link,title,excerpt`),
      fetchAllPages<WpItem>(`${SITE}/wp-json/wp/v2/pages?per_page=100&status=publish&_fields=id,link,title,excerpt`),
      fetchAllPages<WooProduct>(`${SITE}/wp-json/wc/store/v1/products?per_page=100`)
    ]); cache = { expires: Date.now() + 300000, posts, pages, products }; return cache;
  })().finally(() => { loading = null; });
  return loading;
}
function excerpt(text: string, query: string) {
  const ranked = text.split(/(?<=[.!?])\s+/).map((value, i) => ({ value, i, score: tokens(query).filter(w => normalize(value).includes(w)).length })).filter(x => x.score).sort((a,b) => b.score - a.score).slice(0, 5).sort((a,b) => a.i - b.i);
  return [text.slice(0, 500), ...ranked.map(x => x.value)].join(' ').slice(0, 3000);
}
async function fullContent(kind: 'posts' | 'pages', id: number, query: string) {
  try { const item = await (await getResponse(`${SITE}/wp-json/wp/v2/${kind}/${id}?_fields=content`)).json(); return excerpt(stripHtml(item.content?.rendered || '').slice(0, 60000), query); } catch { return ''; }
}
export async function retrieveArcadeEnCasa(query: string): Promise<Retrieval> {
  const index = await getIndex();
  const entityTerms = tokens(query).filter(word => {
    const count = index.products.filter(p => contains(normalize(p.name), word)).length;
    return count > 0 && count <= Math.max(3, index.products.length * 0.04);
  });
  const rankWp = (items: WpItem[]) => items.map(item => ({ item, score: relevance(query, stripHtml(item.title?.rendered), stripHtml(item.excerpt?.rendered)) })).filter(x => x.score > 0 && safeSiteUrl(x.item.link) && (!entityTerms.length || entityTerms.some(word => contains(normalize(stripHtml(x.item.title?.rendered)), word)))).sort((a,b) => b.score-a.score);
  const ranked = index.products.map(item => ({ item, score: relevance(query, stripHtml(item.name), `${stripHtml(item.short_description || item.description)} ${(item.categories || []).map(x => x.name).join(' ')}`) })).filter(x => x.score > 0 && safeSiteUrl(x.item.permalink)).sort((a,b) => b.score-a.score).slice(0, 4);
  const threshold = ranked.length ? Math.max(12, ranked[0].score * 0.6) : Infinity;
  const selected = ranked.filter(x => x.score >= threshold && (!entityTerms.length || entityTerms.some(word => contains(normalize(x.item.name), word)))).slice(0, 3);
  const [articles, pages] = await Promise.all([
    Promise.all(rankWp(index.posts).slice(0, 2).map(async ({item}) => ({ title: stripHtml(item.title?.rendered), url: item.link, type: 'ArcadeEnCasa' as const, content: await fullContent('posts', item.id, query) }))),
    Promise.all(rankWp(index.pages).slice(0, 1).map(async ({item}) => ({ title: stripHtml(item.title?.rendered), url: item.link, type: 'ArcadeEnCasa' as const, content: await fullContent('pages', item.id, query) })))
  ]);
  const products = selected.filter(({item}) => { const src = item.images?.[0]?.src; return src && /^https:\/\//.test(src) && !/placeholder|no-image|sin-imagen/i.test(src); }).map(({item}) => ({ name: stripHtml(item.name), url: item.permalink, image: item.images?.[0]?.src, category: item.categories?.[0]?.name }));
  const sources: SiteSource[] = [...articles, ...pages, ...selected.map(({item}) => ({ title: stripHtml(item.name), url: item.permalink, type: 'Tienda' as const, content: excerpt(stripHtml(`${item.short_description || ''} ${item.description || ''}`), query) }))];
  return { sources, products, context: sources.map(s => `[${s.type}] ${s.title}\nURL: ${s.url}\n${s.content}`).join('\n\n---\n\n').slice(0, 12000), catalog: { products: index.products.length, posts: index.posts.length, pages: index.pages.length, updatedAt: new Date(index.expires-300000).toISOString() } };
}
