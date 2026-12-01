(() => {
  if (window.__ARCADEENCASA_EXPERT__) return;
  window.__ARCADEENCASA_EXPERT__ = true;

  const current = document.currentScript;
  if (!current || !current.src) return;
  const origin = new URL(current.src).origin;
  const mascot = 'https://arcadeencasa.es/wp-content/uploads/2026/11/mascota-ayuda-optimizada-140x175-1.png';

  const host = document.createElement('div');
  host.id = 'arcadeencasa-expert-widget';

  const frameWrap = document.createElement('div');
  frameWrap.className = 'aec-frame-wrap';
  frameWrap.setAttribute('aria-hidden', 'true');

  const frame = document.createElement('iframe');
  frame.src = origin;
  frame.title = 'Planta Empollona de ArcadeEnCasa';
  frame.loading = 'lazy';
  frame.setAttribute('allow', 'clipboard-write');

  const tail = document.createElement('span');
  tail.className = 'aec-comic-tail';

  frameWrap.append(frame, tail);

  const launcher = document.createElement('button');
  launcher.type = 'button';
  launcher.className = 'aec-launcher';
  launcher.setAttribute('aria-expanded', 'false');
  launcher.setAttribute('aria-label', 'Abrir la Planta Empollona de ArcadeEnCasa');
  launcher.innerHTML = `
    <span class="aec-launcher-copy">
      <strong>¿DUDAS ARCADE?</strong>
    </span>
    <span class="aec-mascot-crop"><img src="${mascot}" alt="" aria-hidden="true"></span>
    <span class="aec-ping">!</span>
  `;

  host.append(frameWrap, launcher);
  document.body.appendChild(host);

  const style = document.createElement('style');
  style.textContent = `
    #arcadeencasa-expert-widget { position:fixed; right:18px; bottom:10px; z-index:2147483000; font-family:'Courier New',Courier,monospace; pointer-events:none; }
    #arcadeencasa-expert-widget * { box-sizing:border-box; }
    #arcadeencasa-expert-widget .aec-launcher { position:relative; display:flex; align-items:center; justify-content:flex-end; width:235px; height:154px; padding:0; border:0; background:transparent; cursor:pointer; pointer-events:auto; filter:drop-shadow(0 8px 12px rgba(0,0,0,.32)); }
    #arcadeencasa-expert-widget .aec-mascot-crop { position:absolute; right:0; bottom:0; width:146px; height:150px; overflow:hidden; display:block; animation:aecMascotIdle 3.2s ease-in-out infinite; transform-origin:50% 100%; }
    #arcadeencasa-expert-widget .aec-mascot-crop img { width:140px; height:175px; object-fit:contain; object-position:center bottom; display:block; }
    #arcadeencasa-expert-widget .aec-launcher-copy { position:absolute; left:0; top:34px; width:126px; padding:11px 11px 10px; border:3px solid #17100d; border-radius:18px 18px 4px 18px; background:#fffdf1; color:#17100d; box-shadow:5px 5px 0 #b2ebf2; text-align:left; transform:rotate(-2deg); }
    #arcadeencasa-expert-widget .aec-launcher-copy::after { content:''; position:absolute; right:-17px; bottom:8px; width:25px; height:22px; background:#fffdf1; border-right:3px solid #17100d; border-bottom:3px solid #17100d; transform:skewX(-35deg) rotate(-20deg); }
    #arcadeencasa-expert-widget .aec-launcher-copy strong { display:block; color:#4a0404; font-size:13px; line-height:1.05; }
    #arcadeencasa-expert-widget .aec-ping { position:absolute; right:19px; top:4px; width:28px; height:28px; display:grid; place-items:center; border:3px solid #17100d; border-radius:50%; background:#d7ff39; color:#4a0404; font-size:17px; font-weight:900; animation:aecPing 1.7s ease-in-out infinite; }
    #arcadeencasa-expert-widget .aec-frame-wrap { position:absolute; right:102px; bottom:142px; width:min(520px,calc(100vw - 36px)); height:min(710px,calc(100vh - 175px)); opacity:0; transform:translateY(16px) scale(.97); transform-origin:100% 100%; pointer-events:none; transition:opacity .18s ease,transform .18s ease; }
    #arcadeencasa-expert-widget.aec-open .aec-frame-wrap { opacity:1; transform:translateY(0) scale(1); pointer-events:auto; }
    #arcadeencasa-expert-widget iframe { width:100%; height:100%; display:block; border:4px solid #17100d; border-radius:28px 28px 8px 28px; background:#fffdf1; box-shadow:9px 9px 0 #b2ebf2,15px 15px 0 rgba(74,4,4,.32); }
    #arcadeencasa-expert-widget .aec-comic-tail { position:absolute; right:-20px; bottom:22px; width:48px; height:44px; background:#fffdf1; border-right:4px solid #17100d; border-bottom:4px solid #17100d; transform:skewX(-28deg) rotate(13deg); z-index:2; }
    @keyframes aecMascotIdle { 0%,100% { transform:rotate(-1deg) translateY(0); } 50% { transform:rotate(1.5deg) translateY(-5px); } }
    @keyframes aecPing { 0%,100% { transform:scale(1); } 50% { transform:scale(1.13); } }
    @media (max-width:680px) {
      #arcadeencasa-expert-widget { left:5px; right:auto; bottom:calc(2px + env(safe-area-inset-bottom)); }
      #arcadeencasa-expert-widget .aec-launcher { width:232px; height:116px; overflow:visible; }
      #arcadeencasa-expert-widget .aec-mascot-crop { left:0; right:auto; width:105px; height:108px; z-index:1; }
      #arcadeencasa-expert-widget .aec-mascot-crop img { width:101px; height:126px; }
      #arcadeencasa-expert-widget .aec-launcher-copy { left:106px; top:22px; width:120px; padding:9px 10px 8px; text-align:center; z-index:3; }
      #arcadeencasa-expert-widget .aec-launcher-copy strong { font-size:11px; line-height:1.05; white-space:nowrap; }
      #arcadeencasa-expert-widget .aec-launcher-copy::after { left:-14px; right:auto; bottom:10px; width:22px; height:18px; border-right:0; border-left:3px solid #17100d; border-bottom:3px solid #17100d; transform:skewX(35deg) rotate(20deg); }
      #arcadeencasa-expert-widget .aec-ping { left:92px; right:auto; top:3px; z-index:4; }
      #arcadeencasa-expert-widget .aec-frame-wrap { position:fixed; left:8px; right:8px; bottom:108px; width:auto; height:calc(100dvh - 126px); }
      #arcadeencasa-expert-widget iframe { border-radius:18px 18px 5px 18px; }
      #arcadeencasa-expert-widget .aec-comic-tail { right:22px; bottom:-17px; transform:rotate(42deg) skewX(-20deg); }
    }

    /* AEC mobile launcher: show the complete mascot above legacy WordPress overrides. */
    @media (max-width:680px) {
      html body #arcadeencasa-expert-widget { left:auto !important; right:12px !important; bottom:calc(12px + env(safe-area-inset-bottom, 0px)) !important; width:192px !important; height:110px !important; max-width:calc(100vw - 24px) !important; }
      html body #arcadeencasa-expert-widget .aec-launcher { display:flex !important; width:192px !important; height:110px !important; min-width:0 !important; min-height:0 !important; padding:0 !important; border:0 !important; border-radius:0 !important; overflow:visible !important; }
      html body #arcadeencasa-expert-widget .aec-mascot-crop { left:auto !important; right:0 !important; top:auto !important; bottom:0 !important; width:80px !important; height:100px !important; border-radius:0 !important; overflow:visible !important; }
      html body #arcadeencasa-expert-widget .aec-mascot-crop img { width:80px !important; height:100px !important; max-width:none !important; object-fit:contain !important; object-position:center bottom !important; }
      html body #arcadeencasa-expert-widget .aec-launcher-copy { display:block !important; left:0 !important; top:34px !important; width:108px !important; padding:9px 7px !important; }
      html body #arcadeencasa-expert-widget .aec-launcher-copy strong { font-size:10px !important; white-space:nowrap; }
      html body #arcadeencasa-expert-widget .aec-launcher-copy::after { left:auto; right:-12px; bottom:7px; border-left:0; border-right:3px solid #17100d; transform:skewX(-35deg) rotate(-20deg); }
      html body #arcadeencasa-expert-widget .aec-ping { left:auto !important; right:0 !important; top:0 !important; width:23px; height:23px; font-size:14px; }
      html body #arcadeencasa-expert-widget .aec-frame-wrap { position:fixed !important; left:12px !important; right:12px !important; bottom:calc(132px + env(safe-area-inset-bottom, 0px)) !important; width:auto !important; max-width:none !important; height:calc(100dvh - 156px - env(safe-area-inset-bottom, 0px)) !important; max-height:710px; }
    }
    @media (prefers-reduced-motion:reduce) { #arcadeencasa-expert-widget * { animation:none !important; transition:none !important; } }
  `;
  document.head.appendChild(style);

  launcher.addEventListener('click', () => {
    const open = host.classList.toggle('aec-open');
    frameWrap.setAttribute('aria-hidden', String(!open));
    launcher.setAttribute('aria-expanded', String(open));
    launcher.setAttribute('aria-label', open ? 'Cerrar la Planta Empollona de ArcadeEnCasa' : 'Abrir la Planta Empollona de ArcadeEnCasa');

    if (!open && frame.contentWindow) {
      frame.contentWindow.postMessage({ type: 'AEC_RESET_CONVERSATION' }, origin);
    }
  });
})();