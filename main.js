(() => {
  'use strict';

  const T = window.TIENDA;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const money = (n) => '$' + Math.round(n).toLocaleString('es-AR');
  const params = new URLSearchParams(location.search);
  const byId = (id) => T.productos.find((p) => p.id === id);
  const stockTotal = (p) => Object.values(p.talles).reduce((a, b) => a + b, 0);
  const catName = (id) => (T.categorias.find((c) => c.id === id) || {}).nombre || '';
  const imgOf = (p) => `images/productos/${p.id}.webp`;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  // Si todavía no hay foto, la card muestra un fondo con el nombre en lugar de una imagen rota
  const watchImages = (root = document) => {
    $$('img[data-fallback]', root).forEach((img) => {
      const fail = () => img.closest('[data-media]')?.classList.add('is-missing');
      if (img.complete && !img.naturalWidth && img.getAttribute('src')) fail();
      img.addEventListener('error', fail, { once: true });
    });
  };

  /* ---------- Buscador de talle ---------- */
  // Con busto y cadera del cuerpo recomienda el talle de la tabla de Batista
  const sizeFor = (cm, key) => {
    const i = T.tablaTalles.findIndex((t) => cm <= t[key][1]);
    return i < 0 ? T.tablaTalles.length - 1 : i;
  };
  const mountFinder = (box) => {
    if (!box) return;
    const val = { busto: 92, cadera: 100 };
    const render = () => {
      $$('[data-val]', box).forEach((o) => { o.textContent = `${val[o.dataset.val]} cm`; });
      const ib = sizeFor(val.busto, 'busto');
      const ic = sizeFor(val.cadera, 'cadera');
      const i = Math.max(ib, ic);
      const s = T.tablaTalles[i].talle;
      $$('.finder__size', box).forEach((el, j) => el.classList.toggle('is-on', j === i));
      $('[data-finder-result]', box).textContent = ib !== ic
        ? `Pedí ${s}. Tu busto y tu cadera caen en talles distintos: te conviene el más grande, y en vestidos con lazo podés usar el más chico.`
        : `Pedí ${s}. En las prendas de lino, si te gusta suelto, también te va el talle de arriba.`;
    };
    $('.finder__sizes', box).innerHTML = T.tablaTalles.map((t) => `<li class="finder__size"><b>${t.talle}</b><span>busto ${t.busto[0]}–${t.busto[1]}</span></li>`).join('');
    box.addEventListener('click', (e) => {
      const b = e.target.closest('[data-step]');
      if (!b) return;
      val[b.dataset.key] = Math.min(130, Math.max(76, val[b.dataset.key] + +b.dataset.step));
      render();
    });
    render();
  };
  const FINDER = `
    <div class="finder" data-finder>
      <div class="finder__inputs">
        ${['busto', 'cadera'].map((k) => `
        <div class="finder__input">
          <p>${k === 'busto' ? 'Busto' : 'Cadera'}</p>
          <div>
            <button type="button" data-key="${k}" data-step="-2" aria-label="Restar 2 cm de ${k}">−</button>
            <output data-val="${k}" aria-live="polite"></output>
            <button type="button" data-key="${k}" data-step="2" aria-label="Sumar 2 cm de ${k}">+</button>
          </div>
        </div>`).join('')}
      </div>
      <ol class="finder__sizes"></ol>
      <p class="finder__result" data-finder-result aria-live="polite"></p>
    </div>`;

  /* ---------- Shell: carrito, asistente, aviso de demo ---------- */
  const shell = $('[data-shell]');
  shell.innerHTML = `
    <div class="overlay" data-overlay hidden></div>

    <aside class="drawer" data-drawer aria-label="Carrito" aria-hidden="true">
      <header class="drawer__head">
        <h2>Tu carrito</h2>
        <button type="button" class="icon-btn" data-close-cart aria-label="Cerrar carrito">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </header>
      <div class="drawer__ship" data-free-ship></div>
      <ul class="drawer__items" data-cart-items></ul>
      <p class="drawer__empty" data-cart-empty>Tu carrito está vacío. <a href="index.html#tienda">Ver la tienda</a></p>
      <footer class="drawer__foot" data-cart-foot>
        <p class="drawer__row drawer__row--look" data-cart-look hidden><span>Look completo (10% menos)</span><span data-cart-look-off></span></p>
        <p class="drawer__row"><span>Subtotal</span><b data-cart-subtotal></b></p>
        <p class="drawer__row drawer__row--muted"><span>Pagando por transferencia</span><span data-cart-transfer></span></p>
        <p class="drawer__row drawer__row--muted"><span data-cart-cuotas-label></span><span data-cart-cuotas></span></p>
        <button type="button" class="btn btn--accent btn--block" data-checkout>Finalizar compra</button>
        <button type="button" class="link-btn drawer__keep" data-close-cart>Seguir comprando</button>
      </footer>
    </aside>

    <button type="button" class="chat-fab" data-open-chat aria-label="Abrir asistente">
      <span class="chat-fab__dot" aria-hidden="true"></span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>
      <span class="chat-fab__label">¿Dudas? Te respondo al toque</span>
    </button>

    <section class="chat" data-chat aria-label="Asistente de Batista" aria-hidden="true">
      <header class="chat__head">
        <div class="chat__avatar" aria-hidden="true">B</div>
        <div>
          <p class="chat__name">Asistente Batista</p>
          <p class="chat__status">En línea · responde las 24 hs</p>
        </div>
        <button type="button" class="icon-btn" data-close-chat aria-label="Cerrar asistente">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>
        </button>
      </header>
      <ol class="chat__log" data-chat-log aria-live="polite"></ol>
      <div class="chat__quick" data-chat-quick></div>
      <form class="chat__form" data-chat-form>
        <input type="text" name="q" placeholder="Escribí tu consulta…" autocomplete="off" aria-label="Tu consulta" />
        <button type="submit" class="icon-btn" aria-label="Enviar">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
        </button>
      </form>
      <p class="chat__note">Demo del asistente con IA de Zapien: respuestas simuladas.</p>
    </section>

    <dialog class="modal" data-modal>
      <form method="dialog">
        <p class="kicker kicker--dark" data-modal-kicker>Demo</p>
        <h2 data-modal-title>Esto es una tienda de demostración</h2>
        <div data-modal-body></div>
        <button class="btn btn--dark btn--block" value="ok">Entendido</button>
      </form>
    </dialog>

    <p class="toast" data-toast role="status" hidden></p>
  `;

  const overlay = $('[data-overlay]');
  const modal = $('[data-modal]');
  // kicker: la etiqueta chica de arriba ("Demo" en los avisos de demo, nada en la guía de talles)
  const showModal = (title, html, kicker = 'Demo') => {
    $('[data-modal-kicker]').textContent = kicker;
    $('[data-modal-kicker]').hidden = !kicker;
    $('[data-modal-title]').textContent = title;
    $('[data-modal-body]').innerHTML = html;
    modal.showModal();
  };
  const demoModal = () => showModal('Esto es una tienda de demostración',
    '<p>En una tienda real, acá encontrarías esta información. Esta demo la hizo <a href="https://zapien-desarrollo.vercel.app" target="_blank" rel="noopener">Zapien</a> para mostrar cómo puede quedar la tuya.</p>');
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-demo]')) { e.preventDefault(); demoModal(); }
  });

  let toastTimer;
  const toast = (msg) => {
    const t = $('[data-toast]');
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
  };

  /* ---------- Menú móvil ---------- */
  const menuBtn = $('.header__menu');
  const menu = $('#menu');
  menuBtn?.addEventListener('click', () => {
    const open = !menu.classList.contains('is-open');
    menu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  });

  /* ---------- Paneles laterales (carrito y asistente) ---------- */
  const drawer = $('[data-drawer]');
  const chat = $('[data-chat]');
  const setPanel = (panel, open) => {
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', String(!open));
    overlay.hidden = !(drawer.classList.contains('is-open') || (chat.classList.contains('is-open') && matchMedia('(max-width: 640px)').matches));
    document.body.classList.toggle('no-scroll', !overlay.hidden);
  };
  overlay.addEventListener('click', () => { setPanel(drawer, false); setPanel(chat, false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawer.classList.contains('is-open')) setPanel(drawer, false);
    if (chat.classList.contains('is-open')) setPanel(chat, false);
  });

  /* ---------- Carrito (se guarda en el navegador) ---------- */
  const KEY = 'batista-carrito';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch { cart = []; }
  cart = cart.filter((i) => byId(i.id) && i.color);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {} };
  const bruto = () => cart.reduce((s, i) => s + byId(i.id).precio * i.qty, 0);
  // Look completo: si están las tres prendas, 10% menos sobre una de cada una
  const lookOff = () => (T.look.ids.every((id) => cart.some((i) => i.id === id))
    ? T.look.ids.reduce((s, id) => s + byId(id).precio, 0) * T.look.descuento : 0);
  const subtotal = () => bruto() - lookOff();
  const enCarrito = (id, talle) => cart.filter((i) => i.id === id && i.talle === talle).reduce((s, i) => s + i.qty, 0);

  const renderCart = () => {
    const count = cart.reduce((s, i) => s + i.qty, 0);
    $$('[data-cart-count]').forEach((el) => { el.textContent = count; el.hidden = !count; });
    const list = $('[data-cart-items]');
    list.innerHTML = cart.map((i, idx) => {
      const p = byId(i.id);
      return `
        <li class="line">
          <a class="line__img" data-media href="producto.html?id=${p.id}"><img data-fallback src="${imgOf(p)}" alt="" width="80" height="80" /></a>
          <div class="line__info">
            <a class="line__name" href="producto.html?id=${p.id}">${esc(p.nombre)}</a>
            <p class="line__meta">Talle ${esc(i.talle)}, ${esc(i.color)}</p>
            <div class="qty qty--sm">
              <button type="button" data-line="${idx}" data-delta="-1" aria-label="Restar uno">−</button>
              <output>${i.qty}</output>
              <button type="button" data-line="${idx}" data-delta="1" aria-label="Sumar uno">+</button>
            </div>
          </div>
          <div class="line__end">
            <b>${money(p.precio * i.qty)}</b>
            <button type="button" class="link-btn" data-remove="${idx}">Quitar</button>
          </div>
        </li>`;
    }).join('');
    watchImages(list);
    const sub = subtotal();
    $('[data-cart-empty]').hidden = !!cart.length;
    $('[data-cart-foot]').hidden = !cart.length;
    $('[data-cart-subtotal]').textContent = money(sub);
    const off = lookOff();
    $('[data-cart-look]').hidden = !off;
    $('[data-cart-look-off]').textContent = `−${money(off)}`;
    $('[data-cart-transfer]').textContent = money(sub * (1 - T.descuentoTransferencia));
    $('[data-cart-cuotas-label]').textContent = `${T.cuotasSinInteres} cuotas sin interés de`;
    $('[data-cart-cuotas]').textContent = money(sub / T.cuotasSinInteres);

    // Barra de envío gratis: empuja a sumar un producto más
    const free = $('[data-free-ship]');
    const falta = T.envioGratisDesde - sub;
    const pct = Math.min(100, (sub / T.envioGratisDesde) * 100);
    free.hidden = !cart.length;
    free.innerHTML = falta > 0
      ? `<p>Te faltan <b>${money(falta)}</b> para el <b>envío gratis</b></p><div class="bar"><span style="width:${pct}%"></span></div>`
      : `<p><b>¡Tenés envío gratis!</b></p><div class="bar"><span style="width:100%"></span></div>`;
  };

  const addToCart = (id, talle, qty = 1, color = byId(id).colores[0].n, open = true) => {
    const p = byId(id);
    const ya = cart.find((i) => i.id === id && i.talle === talle && i.color === color);
    const max = p.talles[talle] ?? 0;
    const suma = Math.min(qty, max - enCarrito(id, talle));
    if (suma <= 0) { toast(`No hay más stock de ${p.nombre} talle ${talle}`); return false; }
    if (ya) ya.qty += suma; else cart.push({ id, talle, color, qty: suma });
    save();
    renderCart();
    if (open) setPanel(drawer, true);
    return true;
  };

  $('[data-cart-items]').addEventListener('click', (e) => {
    const d = e.target.closest('[data-delta]');
    const r = e.target.closest('[data-remove]');
    if (d) {
      const line = cart[+d.dataset.line];
      const max = byId(line.id).talles[line.talle] - enCarrito(line.id, line.talle) + line.qty;
      line.qty = Math.max(1, Math.min(max, line.qty + +d.dataset.delta));
    } else if (r) {
      cart.splice(+r.dataset.remove, 1);
    } else return;
    save();
    renderCart();
  });
  $$('[data-open-cart]').forEach((b) => b.addEventListener('click', () => setPanel(drawer, true)));
  $$('[data-close-cart]').forEach((b) => b.addEventListener('click', () => setPanel(drawer, false)));
  $('[data-checkout]').addEventListener('click', () => {
    const sub = subtotal();
    showModal('Así sigue la compra', `
      <ol class="steps-list">
        <li><b>Datos y envío.</b> El cliente completa su dirección y elige envío a domicilio, a sucursal o retiro.</li>
        <li><b>Pago.</b> Paga con Mercado Pago, tarjeta (hasta ${T.cuotasSinInteres} cuotas sin interés de ${money(sub / T.cuotasSinInteres)}) o transferencia con 10% off.</li>
        <li><b>Listo.</b> El stock se descuenta solo y vos recibís el pedido para prepararlo.</li>
      </ol>
      <p>Es una demo: no se cobra nada. La hizo <a href="https://zapien-desarrollo.vercel.app" target="_blank" rel="noopener">Zapien</a>.</p>`);
  });
  renderCart();

  /* ---------- Cards de producto ---------- */
  const card = (p) => {
    const total = stockTotal(p);
    const off = p.precioAnterior ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0;
    const badge = !total ? 'Sin stock' : off ? `-${off}%` : p.badge || '';
    return `
      <article class="card${total ? '' : ' is-out'}">
        <a class="card__media" data-media href="producto.html?id=${p.id}" data-name="${esc(p.nombre)}">
          <img data-fallback src="${imgOf(p)}" alt="${esc(p.nombre)}" width="1024" height="1024" loading="lazy" decoding="async" />
          ${badge ? `<span class="badge${off ? ' badge--sale' : ''}">${badge}</span>` : ''}
        </a>
        <div class="card__body">
          <p class="card__dots" aria-label="Colores: ${esc(p.colores.map((c) => c.n).join(', '))}">${p.colores.map((c) => `<span style="background:${c.hex}"></span>`).join('')}</p>
          <h3 class="card__name"><a href="producto.html?id=${p.id}">${esc(p.nombre)}</a></h3>
          <p class="card__cat">${esc(p.tela)}</p>
          <div class="price">
            <b>${money(p.precio)}</b>
            ${p.precioAnterior ? `<s>${money(p.precioAnterior)}</s>` : ''}
          </div>
          <p class="card__cuotas">${T.cuotasSinInteres} x ${money(p.precio / T.cuotasSinInteres)} sin interés</p>

        </div>
      </article>`;
  };
  const renderGrid = (el, list) => { el.innerHTML = list.map(card).join(''); watchImages(el); };

  /* ---------- Página: inicio ---------- */
  if (document.body.dataset.page === 'inicio') {
    watchImages($('.hero'));
    watchImages($('.look'));
    mountFinder($('[data-finder]'));

    $('[data-categorias]').innerHTML = T.categorias.map((c) => `
      <a class="cat" href="index.html?cat=${c.id}#tienda">
        <span class="cat__media" data-media data-name="${c.nombre}" style="background:${c.tono}"><img data-fallback src="images/categorias/${c.id}.webp" alt="" width="900" height="1125" loading="lazy" /></span>
        <span class="cat__text"><b>${c.nombre}</b><span>${c.bajada}</span></span>
      </a>`).join('');
    watchImages($('[data-categorias]'));

    // Comprá el look entero
    const look = T.look.ids.map(byId);
    const total = look.reduce((s, p) => s + p.precio, 0);
    $('[data-look-list]').innerHTML = look.map((p) => `<li><a href="producto.html?id=${p.id}">${esc(p.nombre)}</a><span>${esc(p.colores[0].n)}</span><b>${money(p.precio)}</b></li>`).join('');
    $('[data-look-price]').innerHTML = `<s>${money(total)}</s> <b>${money(total * (1 - T.look.descuento))}</b>`;
    $('[data-look-add]').addEventListener('click', () => {
      const t = $('[data-look-size]').value;
      const ok = look.map((p) => addToCart(p.id, t, 1, p.colores[0].n, false));
      if (ok.every(Boolean)) { toast(`Agregaste el look en talle ${t}`); setPanel(drawer, true); }
    });

    renderGrid($('[data-destacados]'), T.productos.filter((p) => p.badge === 'Nuevo').slice(0, 4));

    const grid = $('[data-catalogo]');
    const chips = $$('[data-filter-cat] .chip');
    const orden = $('[data-filter-orden]');
    const state = { cat: params.get('cat') || '' };

    const apply = () => {
      chips.forEach((c) => {
        const on = c.dataset.value === state.cat;
        c.classList.toggle('is-active', on);
        c.setAttribute('aria-pressed', String(on));
      });
      let list = T.productos.filter((p) =>
        (!state.cat || (state.cat === 'ofertas' ? p.precioAnterior
          : p.categoria === state.cat)));
      if (orden.value === 'precio-asc') list = [...list].sort((a, b) => a.precio - b.precio);
      if (orden.value === 'precio-desc') list = [...list].sort((a, b) => b.precio - a.precio);
      if (orden.value === 'nombre') list = [...list].sort((a, b) => a.nombre.localeCompare(b.nombre));
      renderGrid(grid, list);
      $('[data-count]').textContent = `${list.length} ${list.length === 1 ? 'producto' : 'productos'}`;
      $('[data-empty]').hidden = !!list.length;
    };
    chips.forEach((c) => c.addEventListener('click', () => {
      state.cat = c.dataset.value;
      const url = new URL(location.href);
      if (state.cat) url.searchParams.set('cat', state.cat); else url.searchParams.delete('cat');
      history.replaceState(null, '', url);
      apply();
    }));
    orden.addEventListener('change', apply);
    $('[data-clear]').addEventListener('click', () => { state.cat = ''; apply(); });
    apply();

    // Los links a la tienda (menú, categorías, ofertas) filtran sin recargar la página:
    // así bajan directo desde donde estás, en vez de volver arriba y bajar de nuevo.
    const toTienda = (smooth) => {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      $('#tienda').scrollIntoView({ behavior: smooth && !reduce ? 'smooth' : 'instant' });
    };
    const samePage = (url) => url.origin === location.origin &&
      url.pathname.replace(/index(\.html)?$/, '') === location.pathname.replace(/index(\.html)?$/, '');
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href]');
      if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target) return;
      const url = new URL(a.href, location.href);
      if (!samePage(url) || url.hash !== '#tienda') return;
      e.preventDefault();
      state.cat = url.searchParams.get('cat') || '';
      history.pushState(null, '', `${location.pathname}${url.search}${url.hash}`);
      apply();
      menu?.classList.remove('is-open');
      menuBtn?.setAttribute('aria-expanded', 'false');
      toTienda(true);
    });
    addEventListener('popstate', () => {
      state.cat = new URLSearchParams(location.search).get('cat') || '';
      apply();
    });
    // Si llegás desde otra página (por ejemplo, la ficha), aparece directo en la tienda
    if (location.hash === '#tienda') requestAnimationFrame(() => toTienda(false));
  }

  /* ---------- Página: producto ---------- */
  let current = null;
  if (document.body.dataset.page === 'producto') {
    current = byId(params.get('id')) || T.productos[0];
    const p = current;
    document.title = `${p.nombre} · Batista`;
    $('[data-crumbs]').innerHTML = `<a href="index.html">Inicio</a><span>/</span><a href="index.html?cat=${p.categoria}#tienda">${catName(p.categoria)}</a><span>/</span><span aria-current="page">${esc(p.nombre)}</span>`;

    const img = $('[data-pdp-img]');
    img.src = imgOf(p);
    img.alt = p.nombre;
    img.dataset.fallback = '';
    const media = $('.pdp__media');
    media.dataset.media = '';
    media.dataset.name = p.nombre;
    watchImages(media);

    const off = p.precioAnterior ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0;
    const badge = $('[data-pdp-badge]');
    if (off || p.badge) { badge.textContent = off ? `-${off}%` : p.badge; badge.classList.toggle('badge--sale', !!off); badge.hidden = false; }

    $('[data-pdp-cat]').textContent = catName(p.categoria);
    $('[data-pdp-name]').textContent = p.nombre;
    $('[data-pdp-color]').textContent = p.tela;
    // Colores: al elegir uno cambia la foto (en la demo, el nombre del recuadro)
    let color = p.colores[0].n;
    const colorBox = $('[data-pdp-colors]');
    colorBox.innerHTML = p.colores.map((c, j) => `<button type="button" class="swatch" data-color="${esc(c.n)}" aria-pressed="${j === 0}" aria-label="${esc(c.n)}" style="--c:${c.hex}"></button>`).join('');
    const pickColor = (n) => {
      color = n;
      $('[data-pdp-color-name]').textContent = n;
      $$('.swatch', colorBox).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.color === n)));
      media.dataset.name = `${p.nombre}, ${n.toLowerCase()}`;
    };
    colorBox.addEventListener('click', (e) => { const b = e.target.closest('.swatch'); if (b) pickColor(b.dataset.color); });

    // Medidas de la prenda según el talle
    const medidas = (t) => {
      const k = Object.keys(p.talles).indexOf(t);
      const m = p.medidas;
      $('[data-pdp-medidas]').innerHTML = `<p class="medidas__title">Medidas de la prenda en talle ${t}</p>
        <dl>${m.campos.map((c, j) => `<div><dt>${c}</dt><dd>${m.S[j] + m.paso[j] * k} cm</dd></div>`).join('')}</dl>
        <p class="medidas__note">La modelo mide 1,68 m y usa talle M.</p>`;
    };
    $('[data-pdp-price]').innerHTML = `<b>${money(p.precio)}</b>${p.precioAnterior ? `<s>${money(p.precioAnterior)}</s>` : ''}`;
    $('[data-pdp-cuotas]').innerHTML = `<b>${T.cuotasSinInteres} cuotas sin interés</b> de ${money(p.precio / T.cuotasSinInteres)}`;
    $('[data-pdp-transfer]').innerHTML = `<b>${money(p.precio * (1 - T.descuentoTransferencia))}</b> pagando por transferencia`;
    $('[data-pdp-desc]').textContent = p.descripcion;
    $('[data-pdp-details]').innerHTML = p.detalles.map((d) => `<li>${esc(d)}</li>`).join('');

    $('[data-size-guide]').addEventListener('click', () => {
      showModal('¿Qué talle soy?', `<p>Medí tu busto y tu cadera con un centímetro, sobre una remera fina.</p>${FINDER}`, '');
      mountFinder($('[data-modal] [data-finder]'));
    });

    // Talles: los que no tienen stock quedan tachados; al elegir uno se ve cuánto queda
    let talle = null;
    let qty = 1;
    const sizes = $('[data-pdp-sizes]');
    const stockMsg = $('[data-pdp-stock]');
    const qtyOut = $('[data-qty-value]');
    const entradas = Object.entries(p.talles);
    sizes.innerHTML = entradas.map(([t, s]) => `
      <button type="button" class="size" data-size="${esc(t)}" ${s ? '' : 'disabled'} aria-pressed="false">${esc(t)}</button>`).join('');
    const pick = (t) => {
      talle = t;
      qty = 1;
      qtyOut.textContent = qty;
      $$('.size', sizes).forEach((b) => {
        const on = b.dataset.size === t;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      const s = p.talles[t];
      medidas(t);
      stockMsg.textContent = s <= 3 ? `¡Quedan solo ${s}!` : `Hay stock (${s} unidades)`;
      stockMsg.classList.toggle('is-low', s <= 3);
      $('[data-size-error]').hidden = true;
    };
    sizes.addEventListener('click', (e) => { const b = e.target.closest('.size'); if (b && !b.disabled) pick(b.dataset.size); });
    const disponibles = entradas.filter(([, s]) => s);
    pickColor(color);
    medidas(p.talles.M ? 'M' : (disponibles[0] || ['S'])[0]);
    if (!disponibles.length) { stockMsg.textContent = 'Sin stock por ahora.'; $('[data-add]').disabled = true; }

    $$('[data-qty]').forEach((b) => b.addEventListener('click', () => {
      const max = talle ? p.talles[talle] : 1;
      qty = Math.max(1, Math.min(max, qty + +b.dataset.qty));
      qtyOut.textContent = qty;
    }));
    $('[data-add]').addEventListener('click', () => {
      if (!talle) { $('[data-size-error]').hidden = false; return; }
      if (addToCart(p.id, talle, qty, color)) toast(`Agregaste ${p.nombre} talle ${talle}, ${color.toLowerCase()}`);
    });

    // Envío según código postal (tarifas de ejemplo)
    $('[data-ship]').addEventListener('submit', (e) => {
      e.preventDefault();
      const cp = e.target.cp.value.trim();
      const out = $('[data-ship-options]');
      out.hidden = false;
      if (!/^\d{4}$/.test(cp)) { out.innerHTML = '<li class="ship__err">Ingresá un código postal de 4 números.</li>'; return; }
      const gratis = p.precio >= T.envioGratisDesde;
      const cerca = +cp >= 2000 && +cp < 2100; // Gran Rosario
      const op = [
        cerca && { n: 'Moto en el día', d: 'Comprando antes de las 13 h', c: 3900 },
        { n: 'Correo a domicilio', d: cerca ? '1 a 2 días hábiles' : '3 a 6 días hábiles', c: cerca ? 5900 : 8900 },
        { n: 'Retiro en sucursal del correo', d: cerca ? '1 a 2 días hábiles' : '3 a 6 días hábiles', c: cerca ? 4900 : 6400 },
        { n: 'Retiro en el taller', d: 'Rosario centro, lunes a sábado', c: 0 },
      ].filter(Boolean);
      out.innerHTML = op.map((o) => `<li><span><b>${o.n}</b>${o.d}</span><b>${!o.c ? 'Gratis' : gratis ? '<s>' + money(o.c) + '</s> Gratis' : money(o.c)}</b></li>`).join('');
    });

    $('[data-ask]').addEventListener('click', () => {
      openChat();
      setTimeout(() => ask(`¿Qué talle de ${p.nombre} me conviene?`), 200);
    });

    const otros = T.productos.filter((x) => x.id !== p.id);
    const rel = [...otros.filter((x) => x.categoria === p.categoria), ...otros.filter((x) => x.categoria !== p.categoria)].slice(0, 4);
    renderGrid($('[data-relacionados]'), rel);
  }

  /* ---------- Asistente 24 hs (respuestas armadas con el catálogo; en la tienda real es IA) ---------- */
  const log = $('[data-chat-log]');
  const quick = $('[data-chat-quick]');
  let started = false;
  let lastProduct = null;

  // Se revisan en orden: primero los nombres de cada prenda, al final las palabras genéricas
  const ALIAS = [
    ['vestido-parana', ['parana']], ['vestido-camalote', ['vestido camalote']], ['vestido-arroyo', ['arroyo', 'estampado']],
    ['solero-rio', ['solero']], ['camisa-delta', ['delta', 'camisa']], ['blusa-camalote', ['blusa', 'camalote']],
    ['remera-ceibo', ['remera', 'ceibo']], ['pantalon-isla', ['isla', 'ancho']], ['pantalon-lino', ['recto', 'pantalon de lino']],
    ['chaleco-totora', ['chaleco', 'totora']], ['saco-bruma', ['saco', 'bruma']], ['cardigan-nube', ['cardigan', 'nube', 'saquito']],
    ['vestido-parana', ['vestido']], ['pantalon-isla', ['pantalon']], ['saco-bruma', ['abrigo']],
  ];
  const findProduct = (q) => {
    const hit = ALIAS.find(([, words]) => words.some((w) => q.includes(w)));
    return hit ? byId(hit[0]) : null;
  };
  const findSize = (q, p) => {
    const tokens = q.toUpperCase().split(/[^A-Z0-9]+/);
    return Object.keys(p.talles).find((t) => tokens.includes(t.toUpperCase()));
  };
  const plink = (p) => `<a href="producto.html?id=${p.id}">${esc(p.nombre)}</a>`;

  const reply = (raw) => {
    const q = norm(raw);
    const p = findProduct(q) || lastProduct || current;
    if (findProduct(q)) lastProduct = findProduct(q);
    const has = (...w) => w.some((x) => q.includes(x));

    if (has('persona', 'humano', 'hablar con', 'asesor', 'vendedor')) {
      return 'Te paso con alguien del equipo, con toda esta conversación para que no tengas que repetir nada. <i>(En la demo no se envía.)</i>';
    }
    const cm = q.match(/(\d{2,3})\s*(cm)?/);
    if (has('que talle', 'mi talle', 'que talle soy', 'medida', 'guia', 'me conviene', 'mido', 'busto', 'cadera', 'largo')) {
      if (cm && has('busto')) {
        const t = T.tablaTalles[sizeFor(+cm[1], 'busto')].talle;
        return `Con ${cm[1]} cm de busto sos talle ${t} en Batista. Si tu cadera es más grande, fijate con el buscador de talle del <a href="index.html#talle">inicio</a>.`;
      }
      if (p) {
        const m = p.medidas;
        return `${plink(p)} en talle M mide ${m.campos.map((c, j) => `${c.toLowerCase()} ${m.S[j] + m.paso[j]} cm`).join(', ')}. ${esc(p.detalles[1])}. Si me decís tu busto en cm, te digo qué talle pedir.`;
      }
      return 'Decime tu medida de busto en cm (por ejemplo "mido 94 de busto") y te digo el talle. También tenés el buscador de talle en el <a href="index.html#talle">inicio</a>.';
    }
    if (has('stock', 'hay ', 'tenes', 'tienen', 'queda', 'disponible', 'talle')) {
      if (!p) return '¿De qué prenda? Por ejemplo: "¿tenés el vestido Paraná en M?" o "¿hay camisa Delta en lila?".';
      const t = findSize(q, p);
      const col = p.colores.find((c) => q.includes(norm(c.n)));
      if (col && !t) return `${plink(p)} viene en ${col.n.toLowerCase()}. Hay stock en talle ${Object.entries(p.talles).filter(([, n]) => n).map(([k]) => k).join(', ')}.`;
      if (t) {
        const s = p.talles[t];
        return s
          ? `¡Sí! De ${plink(p)} en talle ${t} quedan ${s}. ${s <= 3 ? 'Son las últimas, ' : ''}<a href="producto.html?id=${p.id}">entrá acá</a>, elegí el talle y pagás en la tienda.`
          : `De ${plink(p)} en talle ${t} no nos queda. Tenemos en ${Object.entries(p.talles).filter(([, n]) => n).map(([k]) => k).join(', ')}.`;
      }
      const con = Object.entries(p.talles).filter(([, n]) => n).map(([k]) => k);
      return con.length ? `De ${plink(p)} hay stock en ${con.join(', ')}. ¿Qué talle buscás?` : `${plink(p)} está sin stock por ahora.`;
    }
    if (has('envio', 'envian', 'llega', 'demora', 'tarda', 'correo', 'moto', 'retiro', 'retirar')) {
      return `Enviamos a todo el país por correo (3 a 6 días hábiles); en Rosario llega en el día o retirás gratis en el taller. El envío es gratis desde ${money(T.envioGratisDesde)}. En cada prenda podés calcularlo con tu código postal.`;
    }
    if (has('pago', 'pagar', 'cuota', 'tarjeta', 'transferencia', 'mercado', 'efectivo', 'debito', 'credito')) {
      return `Podés pagar con Mercado Pago, tarjeta de crédito en ${T.cuotasSinInteres} cuotas sin interés, débito o transferencia con 10% off. Todo se paga en la tienda al finalizar la compra.`;
    }
    if (has('look', 'conjunto', 'combina', 'combinar')) {
      return `El look de la semana es ${T.look.ids.map((id) => plink(byId(id))).join(', ')}. Llevando las tres tenés 10% menos, se descuenta solo en el carrito.`;
    }
    if (has('lavar', 'lavado', 'achica', 'encoge', 'arruga', 'plancha', 'tela', 'lino')) {
      return `${p ? `${plink(p)} es de ${esc(p.tela.toLowerCase())}. ` : ''}Nuestro lino viene prelavado: no se achica. Lavalo en frío y colgalo húmedo, así casi no hace falta plancharlo.`;
    }
    if (has('regalo', 'envolver')) {
      return 'Si es para regalo, avisanos en la nota del pedido: va sin el precio adentro y con una tarjeta escrita a mano. Y si no le queda, el primer cambio es gratis.';
    }
    if (has('cambio', 'devol', 'no me queda', 'cambiar')) {
      return 'Tenés 30 días para cambiarla y el primer cambio es gratis, aunque no sea por talle: la retiramos de tu casa. Solo tiene que estar sin uso y con la etiqueta.';
    }
    if (has('precio', 'cuanto sale', 'cuanto cuesta', 'vale') && p) {
      return `${plink(p)} sale ${money(p.precio)}: ${T.cuotasSinInteres} cuotas sin interés de ${money(p.precio / T.cuotasSinInteres)} o ${money(p.precio * (1 - T.descuentoTransferencia))} por transferencia.`;
    }
    if (has('oferta', 'descuento', 'promo', 'sale')) {
      const of = T.productos.filter((x) => x.precioAnterior);
      return `Ahora están en oferta: ${of.map(plink).join(', ')}. <a href="index.html?cat=ofertas#tienda">Ver todas las ofertas</a>.`;
    }
    if (has('comprar', 'quiero', 'lo llevo', 'me lo llevo') && p) {
      return `¡Buenísimo! Entrá a ${plink(p)}, elegí color y talle y tocá "Agregar al carrito": pagás ahí mismo, sin esperar a nadie.`;
    }
    if (has('hola', 'buenas', 'buen dia', 'buenas tardes')) {
      return '¡Hola! ¿En qué te ayudo? Te puedo contar de stock, talles, envíos o formas de pago.';
    }
    if (has('gracias', 'genial', 'perfecto')) return '¡De nada! Cualquier cosa, acá estoy.';
    return 'Esa prefiero pasársela al equipo para no responderte cualquier cosa: le llega tu consulta con todo el contexto. <i>(En la demo no se envía.)</i>';
  };

  const push = (who, html) => {
    const li = document.createElement('li');
    li.className = `msg msg--${who}`;
    li.innerHTML = html;
    log.append(li);
    log.scrollTop = log.scrollHeight;
    return li;
  };
  const ask = (text) => {
    if (!text.trim()) return;
    push('me', esc(text));
    const typing = push('bot', '<span class="typing"><i></i><i></i><i></i></span>');
    setTimeout(() => { typing.innerHTML = reply(text); log.scrollTop = log.scrollHeight; }, 650);
  };
  const quickReplies = () => {
    const base = current
      ? [`¿Qué talle de ${current.nombre} me conviene?`, '¿Se achica al lavarlo?', '¿Puedo cambiarlo?', '¿Cuánto sale el envío?']
      : ['Mido 94 de busto, ¿qué talle soy?', '¿El lino se achica?', '¿Cómo son los cambios?', '¿Cuánto sale el envío?'];
    quick.innerHTML = base.map((q) => `<button type="button" class="chip chip--sm">${esc(q)}</button>`).join('');
  };
  quick.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) ask(b.textContent); });

  function openChat() {
    setPanel(chat, true);
    if (!started) {
      started = true;
      push('bot', current
        ? `¡Hola! Soy el asistente de Batista. ¿Tenés dudas con ${plink(current)}? Preguntame por talles, medidas, colores, stock o envíos.`
        : '¡Hola! Soy el asistente de Batista. Te ayudo a elegir talle y te respondo sobre stock, cambios, envíos y pagos.');
      quickReplies();
    }
    setTimeout(() => $('[data-chat-form] input').focus(), 250);
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-open-chat]')) openChat(); });
  $('[data-close-chat]').addEventListener('click', () => setPanel(chat, false));
  $('[data-chat-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.q;
    ask(input.value);
    input.value = '';
  });
})();
