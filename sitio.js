// sitio.js — chrome compartido del sitio Kalebu Terapéutico
// Inyecta header, footer y botón flotante de WhatsApp en cada página.
// Cada página define: <body data-page="home"> (home | ninos | adultos | nosotros | contacto)

// ── Google Analytics 4 ────────────────────────────────────────────────────
// Responde lo que el píxel de Meta no puede: qué páginas se miran, de dónde
// llega la gente, cuánto se queda y dónde se va. El píxel sirve para que Meta
// optimice anuncios; esto sirve para entender el sitio. Son cosas distintas.
//
// Va acá y no pegado en el <head> de cada página a propósito: son 18 páginas,
// y mantener 18 copias del mismo bloque termina en que alguna queda vieja.
(function () {
  const GA_ID = "G-WE9KLQ7Y8S"; // Propiedad "Kalebu"

  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_ID);
})();

// ── Microsoft Clarity ─────────────────────────────────────────────────────
// Mapas de calor y grabaciones de sesión: dónde tocan, hasta dónde bajan y
// dónde abandonan. GA4 dice cuántos tocan WhatsApp; Clarity muestra qué hicieron
// antes de tocarlo (o de irse). Mientras CLARITY_ID esté vacío no carga nada.
(function () {
  // APAGADO el 29/11/2026. Microsoft pide no usar Clarity en sitios dirigidos a
  // menores de 18, y este además es un sitio de salud. No volver a prenderlo sin
  // que lo decidan las dueñas y sin actualizar privacidad.html.
  // ID del proyecto, por si se retoma: zearpyilbp
  const CLARITY_ID = "";
  if (!CLARITY_ID) return;

  (function(c,l,a,r,i,t,y){
    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
  })(window, document, "clarity", "script", CLARITY_ID);
})();

// ── Píxel de Meta ─────────────────────────────────────────────────────────
// Mide visitas y clics a WhatsApp para las campañas de Meta Ads.
(function () {
  const PIXEL_ID = "1352810583459560"; // Píxel "Kalebu Web"

  !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
  n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
  n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
  t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
  document,'script','https://connect.facebook.net/en_US/fbevents.js');

  fbq('init', PIXEL_ID);
  fbq('track', 'PageView');

  // Cada clic a WhatsApp cuenta como contacto — es la conversión que nos importa.
  //
  // Se manda por dos vías a propósito. El pedido normal del píxel se pierde cuando
  // el toque salta a la app de WhatsApp y el navegador descarta lo que quedó
  // pendiente — pasa sobre todo en el navegador interno de Instagram. sendBeacon
  // el navegador lo entrega igual, aunque la página se cierre. Las dos llevan el
  // mismo eventID, así que Meta las deduplica y cuenta un solo contacto.
  document.addEventListener('click', (e) => {
    const wa = e.target.closest('a[href*="wa.me"], a[href*="api.whatsapp.com"]');
    if (!wa) return;

    const page = document.body.dataset.page || 'home';
    const eventID = 'wa-' + Date.now() + '-' + Math.random().toString(36).slice(2, 10);

    fbq('track', 'Contact', {
      content_name: page,
      content_category: 'whatsapp'
    }, { eventID: eventID });

    // El mismo clic, también a Analytics. Sin esto GA sólo cuenta visitas y no
    // se puede saber qué página convierte: la de fono trae muchas visitas y
    // pocos contactos, y la de zona al revés. Ese contraste es el dato útil.
    // Qué botón fue: cada página tiene 8-10 links a WhatsApp (hero, tarjetas,
    // cierre, flotante, menú, footer). Sin esto se sabe que la página convierte
    // pero no qué parte de la página hace el trabajo.
    const seccion = wa.closest('section');
    const titulo = seccion && seccion.querySelector('h1, h2');
    const boton =
      wa.closest('.wa-float')    ? 'flotante' :
      wa.closest('.drawer')      ? 'menu' :
      wa.closest('.site-footer') ? 'footer' :
      wa.closest('.hero')        ? 'hero' :
      (wa.classList.contains('card--wa') ? 'tarjeta: ' : 'seccion: ') +
        (titulo ? titulo.textContent.trim().replace(/\s+/g, ' ').slice(0, 60) : 'sin titulo');

    if (window.gtag) {
      gtag('event', 'contacto_whatsapp', {
        pagina: page,
        boton: boton,
        transport_type: 'beacon' // se entrega aunque el navegador salte a WhatsApp
      });
    }

    if (navigator.sendBeacon) {
      const p = new URLSearchParams({
        id: PIXEL_ID,
        ev: 'Contact',
        eid: eventID,
        dl: location.href,
        rl: document.referrer,
        ts: String(Date.now()),
        'cd[content_name]': page,
        'cd[content_category]': 'whatsapp',
        noscript: '0'
      });
      try { navigator.sendBeacon('https://www.facebook.com/tr/?' + p.toString()); } catch (err) {}
    }
  });
})();

(function () {
  const WA = "https://wa.me/message/PY6KR3HE6FSEK1";
  const IG = "https://instagram.com/kalebu_espacioterapeutico";
  const PHONE_LABEL = "11 7366-4757";
  const MAPS = "https://www.google.com/maps/search/?api=1&query=Gral.+Tom%C3%A1s+Guido+642%2C+Mor%C3%B3n%2C+Buenos+Aires";

  const NAV = [
    { id: "home",     label: "Inicio",                href: "/" },
    { id: "ninos",    label: "Niños y adolescentes",  href: "/ninos" },
    { id: "adultos",  label: "Adultos",               href: "/adultos" },
    { id: "nosotros", label: "Nosotros",              href: "/nosotros" },
    { id: "contacto", label: "Contacto",              href: "/contacto" },
  ];

  const page = document.body.dataset.page || "home";

  // ── Brand mark — figura Kalebu (figura humana con hojas) ─────────────────
  // El logo oficial de Kalebu: el arbol de dos troncos. Antes aca habia un SVG
  // dibujado a mano (una figura humana con hojas en teal y lavanda) que no era
  // el logo de la marca ni usaba sus colores. Se reemplazo por el archivo real.
  const MARK = `
    <img class="brand-mark" src="/logo-kalebu.png" alt="" aria-hidden="true"
         width="229" height="260" decoding="async">`;

  const waIco = (s = 24) => `
    <svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21h.01c5.46 0 9.91-4.45 9.91-9.91C21.96 6.45 17.5 2 12.04 2zm5.8 14.06c-.24.68-1.42 1.32-1.95 1.36-.5.04-.97.22-3.27-.68-2.76-1.09-4.5-3.92-4.64-4.1-.13-.18-1.1-1.46-1.1-2.79 0-1.32.69-1.97.94-2.24.24-.27.53-.34.71-.34.18 0 .35 0 .51.01.16.01.39-.06.6.46.24.56.81 1.94.88 2.08.07.14.12.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.72 1.18 1.54 1.91 1.06.95 1.95 1.24 2.22 1.38.27.14.43.12.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.6-.14.24.09 1.55.73 1.82.86.27.14.45.2.51.31.07.11.07.63-.17 1.31z"/>
    </svg>`;

  const pin = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.6"/></svg>`;
  const igIco = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>`;
  const phoneIco = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>`;

  // ── Header ──────────────────────────────────────────────────────────────
  const navLinks = NAV.map(n =>
    `<a href="${n.href}"${n.id === page ? ' class="is-active"' : ''}>${n.label}</a>`
  ).join("");

  const header = `
    <header class="site-header">
      <div class="wrap">
        <a class="brand" href="/" aria-label="Kalebu Terapéutico — Inicio">
          ${MARK}
          <span class="brand-text">
            <span class="brand-name">Kalebu</span>
            <span class="brand-sub">CET · Centro Espacio Terapéutico</span>
          </span>
        </a>
        <nav class="nav">${navLinks}</nav>
        <button class="menu-btn" id="menuBtn" aria-label="Abrir menú">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </header>`;

  // ── Mobile drawer ─────────────────────────────────────────────────────────
  const drawerLinks = NAV.map(n =>
    `<a class="dl${n.id === page ? ' is-active' : ''}" href="${n.href}">${n.label}</a>`
  ).join("");

  const drawer = `
    <div class="drawer" id="drawer">
      <div class="drawer-shade" data-close></div>
      <div class="drawer-panel">
        <div class="drawer-head">
          <a class="brand" href="/">${MARK}<span class="brand-text"><span class="brand-name">Kalebu</span><span class="brand-sub">CET · Centro Espacio Terapéutico</span></span></a>
          <button class="menu-btn" data-close aria-label="Cerrar menú">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
          </button>
        </div>
        ${drawerLinks}
        <a class="btn btn--wa btn--block" href="${WA}" target="_blank" rel="noopener">${waIco(20)} Reservá tu primera consulta</a>
      </div>
    </div>`;

  // ── Footer ────────────────────────────────────────────────────────────────
  const footer = `
    <footer class="site-footer">
      <div class="wrap">
        <div class="footer-grid">
          <div class="footer-brand">
            <a class="brand" href="/">${MARK}<span class="brand-text"><span class="brand-name">Kalebu</span><span class="brand-sub">CET · Centro Espacio Terapéutico</span></span></a>
            <p>Juntos encontramos el camino. Centro Educativo Terapéutico en Zona Oeste. 🌱</p>
          </div>
          <div class="footer-col">
            <h4>Navegación</h4>
            ${NAV.map(n => `<a href="${n.href}">${n.label}</a>`).join("")}
            <a href="/psicologia">Psicólogo en Morón</a>
            <a href="/fonoaudiologia">Fonoaudiología en Morón</a>
            <a href="/psicopedagogia">Psicopedagogía en Morón</a>
            <a href="/psicomotricidad">Psicomotricidad en Morón</a>
            <a href="/musicoterapia">Musicoterapia en Morón</a>
            <a href="/terapia-ocupacional">Terapia Ocupacional en Morón</a>
          </div>
          <div class="footer-col">
            <h4>Contacto</h4>
            <div class="footer-line">${pin}<a href="${MAPS}" target="_blank" rel="noopener">Gral. Tomás Guido 642<br>Morón, Buenos Aires</a></div>
            <div class="footer-line">${phoneIco}<a href="${WA}" target="_blank" rel="noopener">WhatsApp ${PHONE_LABEL}</a></div>
            <div class="footer-line">${igIco}<a href="${IG}" target="_blank" rel="noopener">@kalebu_espacioterapeutico</a></div>
          </div>
          <div class="footer-col">
            <h4>Zona de cobertura</h4>
            <a href="/haedo">Psicólogo en Haedo</a>
            <a href="/castelar">Psicólogo en Castelar</a>
            <a href="/merlo">Psicólogo en Merlo</a>
            <a href="/ituzaingo">Psicólogo en Ituzaingó</a>
            <a href="/hurlingham">Psicólogo en Hurlingham</a>
            <a href="/el-palomar">Psicólogo en El Palomar</a>
            <a href="/ramos-mejia">Psicólogo en Ramos Mejía</a>
          </div>
          <div class="footer-col">
            <h4>Obras sociales</h4>
            <p>Trabajamos con obra social y particular.<br>Escribinos con el nombre de la tuya<br>y te confirmamos tu caso.</p>
            <a href="/nosotros">Ver formas de pago →</a>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} Kalebu Terapéutico — Centro Educativo Terapéutico.</span>
          <span>Atención presencial · Obra social y particular.</span>
          <span><a href="/privacidad">Política de privacidad</a></span>
        </div>
      </div>
    </footer>`;

  // ── Floating WhatsApp ───────────────────────────────────────────────────────
  const waFloat = `
    <a class="wa-float" href="${WA}" target="_blank" rel="noopener" aria-label="Escribinos por WhatsApp">
      ${waIco(28)}<span class="wa-label">Reservá tu primera consulta</span>
    </a>`;

  // ── Mount ─────────────────────────────────────────────────────────────────
  document.body.insertAdjacentHTML("afterbegin", header + drawer);
  document.body.insertAdjacentHTML("beforeend", footer + waFloat);

  // Drawer behaviour
  const drawerEl = document.getElementById("drawer");
  document.getElementById("menuBtn").addEventListener("click", () => {
    drawerEl.classList.add("is-open");
    document.body.style.overflow = "hidden";
  });
  drawerEl.addEventListener("click", (e) => {
    if (e.target.closest("[data-close]") || e.target.classList.contains("drawer-shade")) {
      drawerEl.classList.remove("is-open");
      document.body.style.overflow = "";
    }
  });
})();
