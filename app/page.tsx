'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

type Source = {title:string;url:string;type:string};
type Message = { role: 'user' | 'assistant'; content: string; sources?: Source[] };
type Product = { name: string; url: string; image?: string; category?: string };
type Contact = { email: string; whatsapp: string; whatsappUrl: string; partnersUrl: string } | null;
type Reply = { answer: string; mode: string; products: Product[]; contact: Contact; amazonLive: boolean; conversationClosed?: boolean; sources?: Source[]; catalog?: {products:number;posts:number;pages:number;updatedAt:string}|null; degraded?: boolean };

const MASCOT = 'https://arcadeencasa.es/wp-content/uploads/2026/11/mascota-ayuda-optimizada-140x175-1.png';

const welcome: Message = {
  role: 'assistant',
  content: '¡Ey, máquina! Dispara tu duda. Recreativas, consolas, ordenadores, MAME, hardware, historia, tecnología o qué comprar sin tirar la pasta: yo mastico los datos por ti.'
};


function safeLink(value:string){try{const u=new URL(value);return u.protocol==='https:'&&u.hostname==='arcadeencasa.es'&&!u.username&&!u.password;}catch{return false;}}
function AnswerText({text,sources}:{text:string;sources:Source[]}){
  const allowed=new Set(sources.filter(s=>safeLink(s.url)).map(s=>s.url.replace(/\/$/,'')));
  for(const u of ['https://arcadeencasa.es/tienda-arcade/','https://arcadeencasa.es/reviews-analisis/','https://arcadeencasa.es/#aec-contact-form'])allowed.add(u.replace(/\/$/,''));
  return <>{text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s<>]+)/g).map((part,i)=>{
    if(part.startsWith('**')&&part.endsWith('**'))return <strong key={i}>{part.slice(2,-2)}</strong>;
    const url=part.replace(/[).,;]+$/,'');
    if(safeLink(url)&&allowed.has(url.replace(/\/$/,''))){const source=sources.find(s=>s.url.replace(/\/$/,'')===url.replace(/\/$/,''));return <a key={i} href={url} target="_blank" rel="noopener noreferrer">{source?.title || 'Abrir página de Arcade en Casa'} →{part.slice(url.length)}</a>;}
    return part;
  })}</>;
}

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([welcome]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [reply, setReply] = useState<Reply | null>(null);
  const [conversationClosed, setConversationClosed] = useState(false);
  const latestAssistant = useRef<HTMLDivElement | null>(null);

  const reset = () => {
    setMessages([welcome]);
    setReply(null);
    setError('');
    setInput('');
    setLoading(false);
    setConversationClosed(false);
  };

  useEffect(() => {
    try { sessionStorage.removeItem('aec-expert-history'); } catch {}

    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === 'AEC_RESET_CONVERSATION') reset();
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    const last = messages[messages.length - 1];
    if (messages.length <= 1 || loading || last?.role !== 'assistant') return;

    const timer = window.setTimeout(() => {
      latestAssistant.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);

    return () => window.clearTimeout(timer);
  }, [messages, loading]);

  const canSend = useMemo(() => input.trim().length > 0 && !loading, [input, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const base = conversationClosed ? [welcome] : messages;
    const next = [...base, { role: 'user' as const, content: text }];

    setMessages(next);
    setConversationClosed(false);
    setInput('');
    setLoading(true);
    setError('');
    setReply(null);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(-6) })
      });
      const data = await response.json();
      if (!response.ok && !data?.answer) throw new Error(data?.error || 'Error desconocido');
      const result = data as Reply;
      setMessages(previous => [...previous, { role: 'assistant', content: result.answer, sources: result.sources }]);
      setConversationClosed(Boolean(result.conversationClosed));
      setReply(result.conversationClosed ? null : result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'La planta se ha quedado tiesa un segundo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="aec-shell">
      <section className="aec-chat" aria-label="Planta Empollona de ArcadeEnCasa">
        <header className="aec-head">
          <div className="aec-head-mascot"><img src={MASCOT} alt="Planta carnívora de ArcadeEnCasa" /></div>
          <div className="aec-brand">
            <strong>LA PLANTA EMPOLLONA</strong>
            <span>ARCADEENCASA // SABE DEMASIADO DE ARCADE</span>
          </div>
          <button className="aec-reset" onClick={reset} aria-label="Nueva consulta">↺</button>
        </header>

        <div className="aec-status">
          <span>{reply?.catalog ? 'Catálogo: '+reply.catalog.products+' productos' : 'Orientación arcade'}</span>
          <span>Compra en el comercio enlazado</span>
          
          <span>Precio y stock: ver ficha</span>
        </div>

        <div className="aec-messages" role="log" aria-label="Conversación con la Planta Empollona" aria-live="polite" aria-relevant="additions">
          {messages.map((message, index) => {
            const isLatestAnswer = message.role === 'assistant' && index === messages.length - 1 && messages.length > 1;
            return (
              <div
                className={`aec-row ${message.role}`}
                key={`${message.role}-${index}`}
                ref={isLatestAnswer ? latestAssistant : undefined}
                style={isLatestAnswer ? { scrollMarginTop: '14px' } : undefined}
              >
                {message.role === 'assistant' ? (
                  <div className="aec-mascot-avatar"><img src={MASCOT} alt="" aria-hidden="true" /></div>
                ) : <div className="aec-avatar-user">TÚ</div>}
                <div className="aec-bubble"><AnswerText text={message.content} sources={message.sources || []} /></div>
              </div>
            );
          })}

          {loading && (
            <div className="aec-row assistant">
              <div className="aec-mascot-avatar"><img src={MASCOT} alt="" aria-hidden="true" /></div>
              <div className="aec-bubble aec-thinking">Estoy rebuscando en mi cerebro pixelado</div>
            </div>
          )}

          {error && <div className="aec-error" role="alert"><strong>GAME OVER:</strong> {error}</div>}

          {reply?.products?.length ? (
            <section className="aec-section">
              <div className="aec-section-title">BOTÍN RECOMENDADO // SIN HUMO</div>
              <div className="aec-products">
                {reply.products.slice(0, 3).map(product => (
                  <article className="aec-product" key={product.url}>
                    {product.image ? <img src={product.image} alt={product.name} /> : <div className="aec-product-placeholder">🕹️</div>}
                    <div className="aec-product-body">
                      <span className="aec-product-meta">{product.category || 'TIENDA ARCADE'}</span>
                      <strong>{product.name}</strong>
                      <a href={product.url} target="_blank" rel="noreferrer">VER FICHA →</a>
                    </div>
                  </article>
                ))}
              </div>
              <p className="aec-privacy">Precio y disponibilidad final: compruébalos al abrir la ficha. Algunos enlaces pueden ser de afiliación sin coste extra.</p>
            </section>
          ) : null}

          {reply?.sources?.some(source => source.type === 'ArcadeEnCasa' && !source.url.includes('/tienda-arcade/') && !source.url.includes('partner') && !messages[messages.length-1]?.content.includes(source.url)) && (
            <section className="aec-section aec-sources" aria-label="Análisis relacionados">
              <div className="aec-section-title">PARA ELEGIR CON CRITERIO</div>
              {reply.sources.filter(source => source.type === 'ArcadeEnCasa' && !source.url.includes('/tienda-arcade/') && !source.url.includes('partner') && safeLink(source.url) && !messages[messages.length-1]?.content.includes(source.url)).slice(0,2).map(source => <a className="aec-source" key={source.url} href={source.url} target="_blank" rel="noopener noreferrer"><b>LEER</b><span>{source.title} →</span></a>)}
            </section>
          )}
          {reply?.contact && (
            <section className="aec-section aec-b2b">
              <div><div className="aec-section-title">PARTNERS // NIVEL EMPRESA</div><strong>¿Quieres vender o colaborar con ArcadeEnCasa?</strong><p>Producto, web, mercado, stock/logística, márgenes y propuesta de valor. Vamos a lo serio.</p></div>
              <div className="aec-b2b-links">
                <a href={`mailto:${reply.contact.email}`}>{reply.contact.email}</a>
                <a href={reply.contact.whatsappUrl} target="_blank" rel="noreferrer">{reply.contact.whatsapp}</a>
                <a href={reply.contact.partnersUrl} target="_blank" rel="noreferrer">ZONA PARTNERS →</a>
              </div>
            </section>
          )}
        </div>

        <footer className="aec-compose-wrap">
          <div className="aec-compose">
            <textarea aria-label="Tu consulta sobre arcade" value={input} onChange={event => setInput(event.target.value)} onKeyDown={event => {
              if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); if (canSend) send(); }
            }} rows={2} maxLength={3000} placeholder={conversationClosed ? 'Nueva consulta, máquina…' : 'Venga, máquina: dispara tu duda arcade…'} />
            <button className="aec-send" onClick={send} disabled={!canSend} aria-label="Enviar pregunta">➤</button>
          </div>
          <p className="aec-privacy">No metas contraseñas, tarjetas ni datos sensibles. Esto es un recreativo, no Fort Knox. <a href="https://arcadeencasa.es/privacy-policy/" target="_blank" rel="noopener noreferrer">Privacidad</a></p>
        </footer>
      </section>
    </main>
  );
}

