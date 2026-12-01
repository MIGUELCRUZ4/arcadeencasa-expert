import { normalize, safeSiteUrl, type SiteSource } from './catalog';

export const CONTACT = {
  email: 'arcadeencasa.miguelcruz@gmail.com',
  whatsapp: '+34 675 907 941 · GrowthPartner360',
  whatsappUrl: 'https://wa.me/34675907941?text=Hola%20ArcadeEnCasa%2C%20quiero%20hablar%20sobre%20una%20colaboraci%C3%B3n%20B2B.',
  partnersUrl: 'https://arcadeencasa.es/partners-arcade-b2b/'
};
export const COMMERCIAL_POLICY = 'Actualmente Arcade en Casa compara productos y enlaza a comercios como Amazon y eBay mediante afiliación. No cobramos tu compra ni emitimos la factura del producto. El pago, la factura, el envío, la garantía y las devoluciones corresponden al vendedor que figure en la oferta, según sus condiciones. Comprueba el modelo y las condiciones vigentes antes de pagar.';
export function intent(query: string) {
  const q = normalize(query);
  if (/(soy|somos|como) (un |una )?(fabricante|proveedor|distribuidor)|colaborar|colaboracion|ser proveedor|b2b|mayorista|programa reseller/.test(q)) return 'b2b';
  if (/(talentec|6\s*\+\s*2)/.test(q) && /(compr|vend|env|disponib|stock|precio)/.test(q)) return 'commercial';
  if (/(factur|garantia|devoluci|quien (cobra|vende|envia)|v[eo]ndeis directamente|enviais|haceis envios|compraros|comprar[ ]+a vosotros|pedido|cobrais|compra.*(directamente|amazon|ebay|donde))/.test(q)) return 'commercial';
  if (/(compatib|funciona|funcionar|sirve|soporta|puedo.*(usar|conectar|jugar)|adaptador.*(para|con))/.test(q)) return 'compatibility';
  if (/\b(ps[45]|xbox|switch|windows)\b/.test(q) && /\b(f310|magicboots|daija|wingman|fgc2|f[357]00x?|8bitdo|victrix|qanba)\b/.test(q)) return 'compatibility';
  if (/(precio|cuanto cuesta|cuanto vale|stock|disponib|coste|en tiempo real)/.test(q)) return 'price';
  if (/(teneis|hay|dame|enlace|donde (leo|leer|puedo leer)).*(resena|analisis)|resena.*(enlace|ficha)/.test(q)) return 'review';
  return 'expert';
}
export function usefulSources(sources: SiteSource[]) { return sources.filter(s => safeSiteUrl(s.url)); }
export function recommendationsRequested(query: string) {
  const q = normalize(query);
  if (/no (quiero|necesito|busco|deseo).{0,70}(recomenda|compra)|sin recomendaciones|solo informaci[oó]n/.test(q)) return false;
  return /recomiend|recomenda|quiero comprar|busco|comparar|cual.{0,30}(mejor|elegir|comprar)|que.{0,30}comprar|elige/.test(q);
}
export function resources(sources: SiteSource[]) {
  const valid = usefulSources(sources);
  return [valid.find(s => s.type === 'ArcadeEnCasa' && !s.url.includes('/tienda-arcade/') && !/partner/.test(s.url)), valid.find(s => s.type === 'Tienda')].filter((s): s is SiteSource => Boolean(s)).map(s => `${s.type === 'Tienda' ? 'Ver ficha' : 'Leer análisis'}: ${s.url}`).join('\n');
}
export function deterministicAnswer(query: string, sources: SiteSource[]) {
  const kind = intent(query), q = normalize(query), links = resources(sources);
  if (kind === 'b2b') return 'Para proponer una colaboración, escríbenos a arcadeencasa.miguelcruz@gmail.com o utiliza la zona de proveedores. Cuéntanos qué fabricas o distribuyes, tu web y cómo trabajas el stock y el envío. Estudiaremos el encaje; no hay un acuerdo confirmado por iniciar esta conversación.';
  if (kind === 'commercial') return COMMERCIAL_POLICY + (/talentec|6\s*\+\s*2/.test(q) ? '\n\nNo tengo una oferta de venta directa confirmada para el kit TALENTEC 6+2. No puedo darte por cerrado un suministro, un precio ni un plazo.' : '') + (links ? '\n\n'+links : '');
  if (kind === 'price') return 'No consulto el precio ni el stock de Amazon en tiempo real. Abre la ficha y, desde ella, la oferta del vendedor para comprobar los datos vigentes. No voy a darte un importe o una disponibilidad sin verificar.' + (links ? '\n\n'+links : '\n\nPuedes localizar el producto en https://arcadeencasa.es/tienda-arcade/');
  if (kind === 'review') return sources.some(s => s.type === 'ArcadeEnCasa' && !/partner|tienda-arcade/.test(s.url)) ? 'Aquí tienes el contenido de Arcade en Casa relacionado con el modelo que indicas. Comprueba la variante exacta en la ficha:\n\n'+links : 'No he localizado una reseña verificada para esa referencia. '+(links || 'Puedes consultar el índice en https://arcadeencasa.es/reviews-analisis/');
  if (kind !== 'compatibility') return null;
  // Only combinations backed by product documentation are answered affirmatively.
  if (/\bf310\b/.test(q) && /\bps[45]\b|playstation|\bxbox\b|\bswitch\b/.test(q)) return 'El Logitech F310 es un mando USB para PC. No tiene compatibilidad nativa documentada con esa consola. No te recomiendo MagicBoots-S5 como solución directa para el F310: la documentación de MAYFLASH lo destina a sus equipos compatibles, como las familias F300/F500. Un adaptador exige verificar mando, consola y juego exactos.\n\n'+(links || 'Consulta el análisis del modelo antes de comprar.');
  if (/\bf310\b/.test(q) && /\bpc\b|windows/.test(q)) return 'El Logitech F310 es un mando USB con cable para PC, con modos XInput y DirectInput. En Windows, XInput utiliza el controlador estándar del sistema; el juego o emulador debe admitir ese modo. Esto no confirma otras plataformas ni todas las funciones de cada juego. Revisa las limitaciones de software y el modelo exacto en nuestro análisis.\n\n'+links;
  if (/magicboots/.test(q) && /\bf(300|500)\b/.test(q) && /ps5|ps4/.test(q) && !/f310/.test(q)) return 'MAYFLASH documenta MagicBoots-S5 para modelos de sus familias F300/F500 en PS4/PS5. Comprueba en la ficha el modelo exacto, la revisión, el firmware y el modo de conexión exigidos. No extiendas esa compatibilidad a cualquier mando USB.\n\n'+links;
  return 'No tengo confirmación documental suficiente para asegurar esa combinación de mando, plataforma y juego. No la daré por compatible solo porque use USB o aparezca un adaptador en el catálogo. Comprueba la tabla oficial de compatibilidad y las condiciones de la variante exacta antes de comprar.'+(links?'\n\n'+links:'\n\nSi falta alguno de esos datos, indícalo para concretar la comprobación.');
}
export function fallbackAnswer(sources: SiteSource[]) {
  const links=resources(sources);
  return links ? 'No he podido completar una respuesta fiable a esta consulta. Sí he localizado estas fichas y análisis para que puedas revisar el modelo y sus límites, sin inventar prestaciones ni precios:\n\n'+links : 'No he podido completar una respuesta fiable ni localizar una ficha que coincida. Puedes revisar el catálogo en https://arcadeencasa.es/tienda-arcade/ o contactar desde https://arcadeencasa.es/#aec-contact-form';
}
export function validGeneratedAnswer(answer: string, finishReason: string | null | undefined, sources: SiteSource[]) {
  if (!answer.trim() || finishReason !== 'stop' || answer.length > 2200) return false;
  if (!/[.!?…][\s*_]*$/.test(answer.trim())) return false;
  const q=normalize(answer);
  if (/(somos nosotros quienes|nosotros (enviamos|facturamos|cobramos)|te (enviamos|cobramos)|nuestro (envio|servicio posventa)|stock disponible|envio garantizado|compatib|funciona en|funcionara|te sirve|puedes conect|conectar.*ps5|admite.*(ps5|ps4|xbox|switch)|soporta.*(ps5|ps4|xbox|switch))/.test(q)) return false;
  if (/\d[\d.,]*\s*(€|euros|eur\b)|\d[\d.,]*\s*(?:dolares|\$)/i.test(answer)) return false;
  const allowed=new Set(usefulSources(sources).map(s=>s.url.replace(/\/$/,'')));
  const urls=answer.match(/https?:\/\/[^\s<>]+/g)||[];
  return urls.every(url=>allowed.has(url.replace(/[).,;]+$/,'').replace(/\/$/,'')));
}
