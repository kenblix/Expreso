'use strict';
/* ==========================================================================
   EXPRESO by RIT Enterprise: site behaviour
   Reads its content from content.js (CONFIG, MODELS, FAQS).
   1 Helpers        2 Contact bindings   3 Model cards (home)   4 Model pages
   5 Navigation     6 Hero carousel      7 Photo story          8 Enquiry tabs
   9 Forms          10 FAQ               11 Modal + lightbox    12 Motion
   13 Boot
   ========================================================================== */

/* 1 HELPERS --------------------------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const digits = s => String(s || '').replace(/\D/g, '');
const RM = window.matchMedia('(prefers-reduced-motion: reduce)');
const isPlaceholder = v => !v || /X{3,}|\[|your-domain/i.test(v);
const waReady = () => /^\d{8,15}$/.test(CONFIG.whatsapp);
const waUrl = msg => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(msg)}`;
const img = key => (CONFIG.images && CONFIG.images[key]) || '';
const ICON = (id, cls = '') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;

function safeHash() {
  const raw = (location.hash || '').slice(1);
  if (!raw) return '';
  try { return decodeURIComponent(raw); } catch (e) { return ''; }
}

const PAGE = document.body.dataset.page || 'home';
const IS_DETAIL = Object.prototype.hasOwnProperty.call(MODELS, PAGE);
const MODEL_IDS = Object.keys(MODELS);
const MODEL_NAMES = {};
MODEL_IDS.forEach(id => { MODEL_NAMES[MODELS[id].key] = MODELS[id].name; });

/* a [Bracketed] value in the content files becomes a quiet "to be added" marker */
const tbcInline = t => `<span class="tbc-inline">${esc(t)}</span>`;
const withPlaceholders = html => String(html).replace(/\[[^\]]+\]/g, m => tbcInline(m));

/* Touch swipe. Fires onLeft / onRight on a mostly-horizontal flick. Mouse is
   ignored. The element needs touch-action: pan-y so vertical scroll still works. */
function onSwipe(el, onLeft, onRight) {
  if (!el) return;
  let s = null;
  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse') return;
    s = { x: e.clientX, y: e.clientY, t: performance.now() };
  });
  el.addEventListener('pointerup', e => {
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y, dt = performance.now() - s.t;
    s = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5 || dt > 800) return;
    (dx < 0 ? onLeft : onRight)();
  });
  el.addEventListener('pointercancel', () => { s = null; });
}

/* Accessible tab behaviour: arrow keys, Home and End. */
function wireTabs(tabs, onSelect) {
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => onSelect(i));
    t.addEventListener('keydown', e => {
      const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      let n = null;
      if (e.key in keys) n = (i + keys[e.key] + tabs.length) % tabs.length;
      else if (e.key === 'Home') n = 0;
      else if (e.key === 'End') n = tabs.length - 1;
      if (n === null) return;
      e.preventDefault();
      onSelect(n); tabs[n].focus();
    });
  });
}

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3600);
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied to clipboard.'); return; } catch (e) { /* fall through */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    toast(ok ? 'Copied to clipboard.' : 'Select the text and copy it manually.');
  } catch (e) { toast('Select the text and copy it manually.'); }
}

/* 2 CONTACT BINDINGS ------------------------------------------------------ */
/* Fills contact text and WhatsApp / phone / social links from CONFIG.
   Safe to call again after any render. */
function updateBindings() {
  $$('[data-bind]').forEach(el => {
    const v = CONFIG[el.dataset.bind] || '';
    el.textContent = v;
    el.classList.toggle('tbc-inline', isPlaceholder(v));
  });
  $$('[data-map-link]').forEach(el => {
    el.href = CONFIG.mapLink || '#';
    el.target = '_blank';
    el.rel = 'noopener noreferrer';
  });
  $$('[data-wa]').forEach(a => {
    if (waReady()) { a.href = waUrl(a.dataset.waMsg || 'Hello EXPRESO'); a.target = '_blank'; a.rel = 'noopener'; }
    else { a.href = '#'; a.removeAttribute('target'); }
  });
  $$('[data-tel]').forEach(a => { a.href = isPlaceholder(CONFIG.phoneTel) ? '#' : `tel:${CONFIG.phoneTel}`; });
  $$('[data-social]').forEach(a => {
    const u = CONFIG[a.dataset.social];
    if (u) { a.href = u; a.target = '_blank'; a.rel = 'noopener'; } else { a.href = '#'; a.removeAttribute('target'); }
  });
}

/* Global click handling for the small things that appear everywhere. */
document.addEventListener('click', e => {
  const wa = e.target.closest('[data-wa]');
  if (wa && !waReady()) { e.preventDefault(); console.warn('EXPRESO: set CONFIG.whatsapp in js/content.js'); toast('WhatsApp chat is not available right now. Please call us instead.'); return; }
  const tel = e.target.closest('[data-tel]');
  if (tel && isPlaceholder(CONFIG.phoneTel)) { e.preventDefault(); console.warn('EXPRESO: set CONFIG.phoneTel in js/content.js'); toast('Phone number coming soon. Please use WhatsApp or the enquiry form.'); return; }
  const soc = e.target.closest('[data-social]');
  if (soc && !CONFIG[soc.dataset.social]) { e.preventDefault(); console.warn(`EXPRESO: set CONFIG.${soc.dataset.social} in js/content.js`); toast(`Our ${soc.dataset.social[0].toUpperCase() + soc.dataset.social.slice(1)} page is coming soon.`); return; }

  const go = e.target.closest('[data-go]');
  if (go) {
    e.preventDefault(); closeModal();
    if (IS_DETAIL || PAGE === '404') location.href = `index.html#${go.dataset.go}`;
    else { const t = document.getElementById(go.dataset.go); if (t) { t.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth' }); history.replaceState(null, '', `#${go.dataset.go}`); } }
    return;
  }
  const toastBtn = e.target.closest('[data-toast]');
  if (toastBtn) toast(toastBtn.dataset.toast);
  const copy = e.target.closest('[data-copy]');
  if (copy) copyText(CONFIG[copy.dataset.copy] || '');

  const a = e.target.closest('a[href]');
  if (a && a.getAttribute('href') === '#') e.preventDefault();      /* inert placeholder links never jump to top */
  if (a && a.closest('#links')) closeMenu();

  const zoom = e.target.closest('[data-zoom]');
  if (zoom) { const im = $('img', zoom); if (im) openLightbox(im.currentSrc || im.src, im.alt, zoom); }
});

/* 3 MODEL CARDS (home) ---------------------------------------------------- */
function specValue(m, label) {
  const v = m.values && m.values[label];
  return v ? esc(v) : '<span class="tbc" title="To be confirmed">TBC</span>';
}

function modelCard(id, n, total) {
  const m = MODELS[id];
  return `
  <article class="model" id="model-${m.key}" role="group" aria-roledescription="slide" aria-label="${n} of ${total}">
    <a class="model-stage stage" data-tint="${m.tint}" href="${id}.html" tabindex="-1" aria-hidden="true">
      <span class="ghost" aria-hidden="true">${esc(m.ghost)}</span>
      <img class="vehicle" src="${esc(img(m.vehicleImage))}" alt="" loading="lazy" decoding="async">
    </a>
    <div class="model-body">
      <p class="eyebrow">${esc(m.tag)}</p>
      <h3>${m.nameHTML}</h3>
      <p class="lead">${esc(m.blurb)}</p>
      <dl class="specs">
        ${m.keySpecs.map(s => `<div class="spec"><dt>${esc(s)}</dt><dd>${specValue(m, s)}</dd></div>`).join('')}
      </dl>
      <div class="actions">
        <a class="btn btn-primary" href="${id}.html">View Details ${ICON('arrow')}</a>
        <button class="btn btn-ghost" type="button" data-open-enquiry="${m.key}">Enquire Now</button>
      </div>
    </div>
  </article>`;
}

function initModels() {
  const track = $('#model-list');
  if (!track) return;
  track.innerHTML = MODEL_IDS.map((id, i) => modelCard(id, i + 1, MODEL_IDS.length)).join('');
  const cards = $$('.model', track);
  const dots = $('#model-dots');
  dots.innerHTML = cards.map((_, i) => `<button type="button" class="car-dot" aria-label="Show model ${i + 1}"></button>`).join('');
  const dotBtns = $$('.car-dot', dots);
  const prev = $('#model-prev'), next = $('#model-next');
  let cur = 0;

  const step = () => cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth;
  const scrollToCard = n => track.scrollTo({ left: Math.max(0, Math.min(cards.length - 1, n)) * step(), behavior: RM.matches ? 'auto' : 'smooth' });
  const sync = () => {
    cur = Math.max(0, Math.min(cards.length - 1, Math.round(track.scrollLeft / (step() || 1))));
    dotBtns.forEach((d, i) => { d.classList.toggle('is-active', i === cur); if (i === cur) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
    prev.disabled = cur === 0; next.disabled = cur === cards.length - 1;
  };
  let raf = 0;
  track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sync); }, { passive: true });
  dotBtns.forEach((d, i) => d.addEventListener('click', () => scrollToCard(i)));
  prev.addEventListener('click', () => scrollToCard(cur - 1));
  next.addEventListener('click', () => scrollToCard(cur + 1));
  window.addEventListener('resize', sync);
  sync();
}

/* 4 MODEL PAGES ----------------------------------------------------------- */
function detailHTML(id) {
  const m = MODELS[id], o = MODELS[m.other];
  const mini = m.keySpecs.slice(0, 3).map(s => `<div class="stat"><dt>${esc(s)}</dt><dd${(m.values[s] || '').length > 14 ? ' class="long"' : ''}>${specValue(m, s)}</dd></div>`).join('');

  const colorChips = m.colors.map((c, i) => `
    <button class="color-chip" type="button" data-color="${i}" aria-pressed="false">
      <i style="--sw:${SWATCHES[c] || '#999'}" aria-hidden="true"></i><span>${esc(c)}</span>
    </button>`).join('');

  const overview = m.overview.map(p => `<p>${esc(p)}</p>`).join('');
  const uses = m.designedFor.map(x => `<li>${ICON('check')}<span>${esc(x)}</span></li>`).join('');

  const specGroups = m.groups.map(([g, rows]) => `
    <section class="spec-card rv" aria-label="${esc(g)}">
      <h3>${esc(g)}</h3>
      <dl>${rows.map(r => `<div class="spec-row"><dt>${esc(r)}</dt><dd>${specValue(m, r)}</dd></div>`).join('')}</dl>
    </section>`).join('');

  const features = m.features.map((f, i) => {
    const feat = typeof f === 'string' ? { t: f } : f;
    return `<article class="feature rv" style="--d:${(i % 3) * 0.07}s">
      <span class="feature-n">${String(i + 1).padStart(2, '0')}</span>
      <h3>${esc(feat.t)}</h3>
      <p>${feat.d ? esc(feat.d) : tbcInline('[Describe this feature once confirmed]')}</p>
    </article>`;
  }).join('');

  const modelParts = Array.isArray(m.parts) ? m.parts : [];
  /* like the gallery, the spare parts section stays hidden until at least one part photo exists */
  const partSrc = s => s.image ? (img(s.image) || (s.image.includes('/') ? s.image : '')) : '';
  const hasParts = modelParts.some(s => partSrc(s));
  const parts = modelParts.length
    ? `<div class="parts">${modelParts.map((s, i) => {
      const src = s.image ? (img(s.image) || (s.image.includes('/') ? s.image : '')) : '';
      const media = src
        ? `<button class="part-img" type="button" data-zoom aria-label="Enlarge photo: ${esc(s.name)}">
              <img src="${esc(src)}" alt="${esc(m.short)} spare part: ${esc(s.name.toLowerCase())}" loading="lazy" decoding="async">
            </button>`
        : `<div class="part-img part-img-empty" aria-hidden="true"><span>Photo coming soon</span></div>`;
      return `<article class="part rv" style="--d:${(i % 3) * 0.07}s">
          ${media}
          <h3>${esc(s.name)}</h3>
          <p>${s.note ? esc(s.note) : tbcInline('[Describe this part, what it does and when it needs replacing]')}</p>
        </article>`;
    }).join('')}</div>`
    : `<p class="lead">${tbcInline(`[Spare parts and photos for ${m.short} to be added]`)}</p>`;

  const galleryItems = GALLERY_LABELS[m.key].map((label, i) => {
    const src = img(`${m.key}Gallery${i + 1}`);
    return src ? `<figure class="g-item rv"><button type="button" data-zoom aria-label="Enlarge photo: ${esc(label)}"><img src="${esc(src)}" alt="${esc(m.short)}: ${esc(label.toLowerCase())}" loading="lazy" decoding="async"></button><figcaption>${esc(label)}</figcaption></figure>` : '';
  }).join('');
  const hasGallery = galleryItems.trim() !== '';

  const sections = [['overview', 'Overview'], ['specifications', 'Specifications'], ['features', 'Features']];
  if (hasParts) sections.push(['spare-parts', 'Spare parts']);
  if (hasGallery) sections.push(['gallery', 'Gallery']);
  const galleryNum = String(sections.length).padStart(2, '0');

  return `
  <section class="d-hero">
    <div class="d-hero-in">
      <div class="d-head">
        <h1>${m.nameHTML}</h1>
        <p class="lead">${esc(m.blurb)}</p>
      </div>
      <div class="d-vehicle">
        <div class="stage d-stage" data-tint="${m.tint}">
          <span class="ghost" aria-hidden="true">${esc(m.ghost)}</span>
          <button class="stage-zoom" type="button" data-zoom aria-label="Enlarge photo">
            <img class="vehicle" id="d-main" src="${esc(img(m.vehicleImage))}" alt="${esc(m.vehicleAlt)}" fetchpriority="high" decoding="async">
          </button>
          <p class="d-soon" id="d-soon" role="status" hidden></p>
        </div>
        <div class="colors" role="group" aria-label="Colours">
          <p class="colors-label">Colours <span id="color-name">${m.colors.length} options</span></p>
          <div class="color-row">${colorChips}</div>
        </div>
      </div>
      <div class="d-facts">
        <dl class="d-mini">${mini}</dl>
        <div class="actions">
          <button class="btn btn-primary" type="button" data-open-enquiry="${m.key}">Enquire Now</button>
          <a class="btn btn-ghost" href="index.html#models">All models</a>
        </div>
      </div>
    </div>
  </section>

  <div class="d-subnav" id="d-subnav">
    <div class="d-subnav-in">
      <nav aria-label="On this page">${sections.map(([sid, t]) => `<a href="#${sid}" data-spy="${sid}">${t}</a>`).join('')}</nav>
      <button class="btn btn-primary btn-sm" type="button" data-open-enquiry="${m.key}">Enquire Now</button>
    </div>
  </div>

  <div class="d-body">
    <div class="wrap">
      <section class="d-sec" id="overview" aria-labelledby="t-overview">
        <header class="d-sec-head rv"><span class="d-sec-n">01</span><h2 id="t-overview">Overview</h2></header>
        <div class="overview-grid">
          <div class="overview-copy rv">
            <h3>${esc(m.name)}</h3>
            ${overview}
          </div>
          <aside class="use-card rv" style="--d:.08s">
            <p class="eyebrow">Suggested use</p>
            <ul>${uses}</ul>
          </aside>
        </div>
      </section>

      <section class="d-sec" id="specifications" aria-labelledby="t-specs">
        <header class="d-sec-head rv"><span class="d-sec-n">02</span><h2 id="t-specs">Specifications</h2></header>
        <div class="spec-cards">${specGroups}</div>
      </section>
      <section class="d-sec" id="features" aria-labelledby="t-features">
        <header class="d-sec-head rv"><span class="d-sec-n">03</span><h2 id="t-features">Features</h2></header>
        <div class="features">${features}</div>
      </section>

      ${hasParts ? `<section class="d-sec" id="spare-parts" aria-labelledby="t-parts">
        <header class="d-sec-head rv"><span class="d-sec-n">04</span><h2 id="t-parts">Spare parts</h2></header>
        ${parts}
      </section>` : ''}

      ${hasGallery ? `<section class="d-sec" id="gallery" aria-labelledby="t-gallery">
        <header class="d-sec-head rv"><span class="d-sec-n">${galleryNum}</span><h2 id="t-gallery">Gallery</h2></header>
        <div class="gallery">${galleryItems}</div>
      </section>` : ''}

      <div class="d-cta rv">
        <div>
          <h2>Interested in the ${esc(m.short)}?</h2>
          <p class="lead">Send an enquiry for pricing, availability and next steps.</p>
        </div>
        <div class="actions">
          <button class="btn btn-primary" type="button" data-open-enquiry="${m.key}">Enquire Now</button>
          <a class="btn btn-wa" href="#" data-wa data-wa-msg="Hello EXPRESO, I would like to know more about the ${esc(m.name)}.">${ICON('wa')} WhatsApp</a>
        </div>
      </div>

      <a class="other-model rv" href="${m.other}.html">
        <span class="other-thumb stage" data-tint="${o.tint}"><img src="${esc(img(o.vehicleImage))}" alt="" loading="lazy"></span>
        <span class="other-txt"><span>Also in the range · ${esc(o.n)}</span><b>${esc(o.name)}</b></span>
        ${ICON('arrow', 'other-arrow')}
      </a>
    </div>
  </div>`;
}

function initDetail() {
  const m = MODELS[PAGE];
  $('#main').innerHTML = detailHTML(PAGE);

  /* colour chips: preload colour photo first, then swap without blanking */
  const main = $('#d-main'), soon = $('#d-soon'), label = $('#color-name'), stage = main.closest('.d-stage');
  const chips = $$('.color-chip');
  const primary = img(m.vehicleImage);
  let colorReq = 0;
  const swapMain = (s, alt) => {
    if (main.getAttribute('src') !== s) {
      main.src = s;
      if (!RM.matches && main.animate) main.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
    }
    main.alt = alt;
  };
  const showColor = (s, alt) => {
    if (main.getAttribute('src') === s) {
      main.alt = alt;
      if (stage) stage.classList.remove('is-loading');
      return;
    }
    const req = ++colorReq;
    const pre = new Image();
    pre.onload = () => {
      if (req !== colorReq) return;
      if (stage) stage.classList.remove('is-loading');
      swapMain(s, alt);
    };
    pre.onerror = () => {
      if (req !== colorReq) return;
      if (stage) stage.classList.remove('is-loading');
      toast('Could not load that colour photo. Please try again.');
    };
    pre.src = s;
    if (pre.complete && pre.naturalWidth > 0) {
      pre.onload = null;
      pre.onerror = null;
      if (stage) stage.classList.remove('is-loading');
      swapMain(s, alt);
    } else if (stage) {
      stage.classList.add('is-loading');
    }
  };
  const setColor = i => {
    const name = m.colors[i], src = img(`${m.key}Color${i + 1}`);
    chips.forEach((c, k) => c.setAttribute('aria-pressed', String(k === i)));
    label.textContent = name;
    if (src) { showColor(src, `${m.name} in ${name.toLowerCase()}`); soon.hidden = true; }
    else {
      showColor(primary, m.vehicleAlt);
      soon.hidden = name === m.photoColor;
      soon.textContent = `Photo of the ${name} variant coming soon.`;
    }
  };
  chips.forEach((c, i) => c.addEventListener('click', () => setColor(i)));
  const startIdx = m.photoColor ? m.colors.indexOf(m.photoColor) : -1;
  if (startIdx >= 0) setColor(startIdx);

  /* sub-navigation highlights the section being read */
  const links = $$('[data-spy]');
  const secs = links.map(a => document.getElementById(a.dataset.spy)).filter(Boolean);
  const spy = () => {
    const probe = window.innerHeight * 0.32;
    let active = secs[0] && secs[0].id;
    secs.forEach(s => { if (s.getBoundingClientRect().top <= probe) active = s.id; });
    links.forEach(a => { const on = a.dataset.spy === active; a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  let raf = 0;
  window.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(spy); }, { passive: true });
  spy();

  document.title = `${m.name} | EXPRESO by RIT Enterprise`;
  setActiveNav('models');
  updateBindings();
  observeReveals();
  /* the page is built after load, so honour a #section in the address now */
  const targetId = safeHash();
  if (targetId) { const t = document.getElementById(targetId); if (t) t.scrollIntoView(); }
}

/* 5 NAVIGATION ------------------------------------------------------------ */
function closeMenu() {
  const nav = $('#nav'), b = $('#burger');
  if (!nav || !b) return;
  nav.classList.remove('open');
  b.setAttribute('aria-expanded', 'false');
  b.setAttribute('aria-label', 'Open menu');
}
function setActiveNav(name) {
  $$('.links a').forEach(a => {
    const on = a.dataset.nav === name;
    a.classList.toggle('active', on);
    if (on) a.setAttribute('aria-current', IS_DETAIL ? 'page' : 'true'); else a.removeAttribute('aria-current');
  });
}
function initNav() {
  const nav = $('#nav'), burger = $('#burger');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  });
  document.addEventListener('click', e => { if (nav.classList.contains('open') && !e.target.closest('#nav')) closeMenu(); });
  window.matchMedia('(min-width: 960px)').addEventListener('change', closeMenu);

  let ticking = false;
  const onScroll = () => {
    ticking = false;
    nav.classList.toggle('is-stuck', window.scrollY > 8);
    if (IS_DETAIL) return;
    const probe = window.scrollY + window.innerHeight * 0.3;
    let active = 'home';
    ['models', 'about', 'business', 'faq', 'contact'].forEach(id => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top + window.scrollY <= probe) active = id;
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) active = 'contact';
    setActiveNav(active === 'faq' ? '' : active);
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
}

/* 6 HERO CAROUSEL --------------------------------------------------------- */
function initHero() {
  const root = $('#home');
  if (!root) return;
  const copies = $$('.hslide-copy', root), slides = $$('.vslide', root), tabs = $$('.hero-tab', root);
  const n = copies.length;
  const manual = RM.matches;       /* respect reduced motion; keep autoplay running on clicks */
  root.classList.toggle('is-manual', manual);
  let i = 0;

  function set(k) {
    i = (k + n) % n;
    copies.forEach((el, j) => {
      const on = j === i;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-hidden', String(!on));
      el.toggleAttribute('inert', !on);
    });
    slides.forEach((el, j) => el.classList.toggle('is-active', j === i));
    tabs.forEach((el, j) => { el.classList.toggle('is-active', j === i); if (j === i) el.setAttribute('aria-current', 'true'); else el.removeAttribute('aria-current'); });
    if (!manual) {
      const bar = $('.hero-tab.is-active .hero-tab-bar i', root);
      if (bar) {
        bar.style.animation = 'none';
        void bar.offsetWidth;
        bar.style.animation = '';
      }
    }
  }

  /* the progress bar in each tab drives the autoplay: when it finishes, advance */
  $$('.hero-tab-bar i', root).forEach(bar => bar.addEventListener('animationend', () => {
    if (!manual && bar.closest('.hero-tab.is-active')) set(i + 1);
  }));
  tabs.forEach((t, k) => t.addEventListener('click', () => set(k)));

  document.addEventListener('visibilitychange', () => root.classList.toggle('is-paused', document.hidden));
  root.addEventListener('keydown', e => {
    if (e.target.closest('input,select,textarea')) return;
    if (e.key === 'ArrowRight') set(i + 1);
    if (e.key === 'ArrowLeft') set(i - 1);
  });
  onSwipe(root, () => set(i + 1), () => set(i - 1));

  /* gentle pointer parallax on the vehicle (mouse only) */
  if (!RM.matches) {
    let raf = 0;
    root.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = root.getBoundingClientRect();
        root.style.setProperty('--mx', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
        root.style.setProperty('--my', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
      });
    });
  }
  set(0);
}

/* 7 PHOTO STORY (Behind EXPRESO) ------------------------------------------ */
function initStory() {
  const steps = $$('.step');
  const imgs = $$('.story-img');
  if (!steps.length) return;
  let cur = 0;
  const select = k => {
    cur = k;
    steps.forEach((t, j) => { t.setAttribute('aria-selected', String(j === k)); t.tabIndex = j === k ? 0 : -1; });
    imgs.forEach((im, j) => im.classList.toggle('is-active', j === k));
    $('#stage-title').textContent = `${String(k + 1).padStart(2, '0')}  ${steps[k].dataset.title}`;
    $('#stage-text').textContent = steps[k].dataset.text;
  };
  wireTabs(steps, select);
  onSwipe($('#stage'), () => select(Math.min(steps.length - 1, cur + 1)), () => select(Math.max(0, cur - 1)));
  select(0);
}

/* 8 ENQUIRY TABS ---------------------------------------------------------- */
function initEnquiryTabs() {
  const tabs = [$('#tab-volume'), $('#tab-single')];
  const panels = [$('#panel-volume'), $('#panel-single')];
  const copies = [$('#copy-volume'), $('#copy-single')];
  if (!tabs[0]) return;
  wireTabs(tabs, k => tabs.forEach((t, j) => {
    t.setAttribute('aria-selected', String(j === k)); t.tabIndex = j === k ? 0 : -1;
    panels[j].hidden = j !== k;
    if (copies[j]) copies[j].hidden = j !== k;
  }));
}

/* 9 FORMS ----------------------------------------------------------------- */
function setFieldError(field, el, msg) {
  field.classList.toggle('err', !!msg);
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  let m = $('.err-msg', field);
  if (msg) {
    if (!m) { m = document.createElement('div'); m.className = 'err-msg'; m.id = `${el.id}-err`; field.appendChild(m); }
    m.textContent = msg; el.setAttribute('aria-describedby', m.id);
  } else if (m) { m.remove(); el.removeAttribute('aria-describedby'); }
}
function clearFormErrors(form) {
  if (!form) return;
  $$('.field.err', form).forEach(f => setFieldError(f, $('input,select,textarea', f), ''));
}
function isValidPhone(v) {
  if (!/^\+?[\d\s().-]+$/.test(v)) return false;
  const d = digits(v);
  if (d.length < 10 || d.length > 13) return false;
  if (/^(\d)\1+$/.test(d) || /^(\d)\1{9}$/.test(d.slice(-10))) return false;
  return true;
}
function validateForm(form) {
  let ok = true, firstBad = null;
  $$('.field', form).forEach(f => {
    const el = $('input,select,textarea', f);
    const v = (el.value || '').trim();
    let msg = '';
    if (el.hasAttribute('data-req') && !v) msg = 'This field is required.';
    else if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Enter a valid email address.';
    else if (v && el.type === 'tel' && !isValidPhone(v)) msg = 'Enter a valid phone number (10 to 13 digits).';
    else if (v && el.type === 'number' && (!/^\d+$/.test(v) || Number(v) < 1 || Number(v) > 100000)) msg = 'Enter a whole number of 1 or more.';
    setFieldError(f, el, msg);
    if (msg) { ok = false; if (!firstBad) firstBad = el; }
  });
  if (firstBad) firstBad.focus();
  return ok;
}
function summarise(form) {
  return $$('.field', form).map(f => {
    const el = $('input,select,textarea', f);
    const label = $('label', f).textContent.replace('*', '').trim();
    const val = el.tagName === 'SELECT' ? (el.selectedOptions[0] ? el.selectedOptions[0].textContent : '') : el.value.trim();
    return val && el.value !== '' ? [label, val] : null;
  }).filter(Boolean);
}
async function submitForm(form) {
  if (!validateForm(form)) return;
  const wrap = form.closest('[data-form-wrap]');
  const result = $('[data-result]', wrap);
  const rows = summarise(form);
  const name = (new FormData(form).get('name') || '').toString().trim();
  const kind = form.dataset.kind;
  const msg = [`Hello EXPRESO, this is a ${kind.toLowerCase()}.`, ...rows.map(([k, v]) => `${k}: ${v}`)].join('\n');

  /* optional: deliver to a form endpoint when CONFIG.formEndpoint is set */
  let sent = false;
  if (CONFIG.formEndpoint) {
    const btn = $('[type="submit"]', form);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);
    btn.disabled = true; btn.classList.add('is-busy');
    try {
      const res = await fetch(CONFIG.formEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({ enquiry: kind, ...Object.fromEntries(rows) }),
        signal: controller.signal
      });
      sent = res.ok;
      if (!sent) toast('We could not send that automatically. Please use WhatsApp or email below.');
    } catch (err) {
      toast(err.name === 'AbortError'
        ? 'The request timed out. Please use WhatsApp or email below.'
        : 'We could not send that automatically. Please use WhatsApp or email below.');
    } finally {
      clearTimeout(timer);
      btn.disabled = false; btn.classList.remove('is-busy');
    }
  }

  const mail = `mailto:${CONFIG.email}?subject=${encodeURIComponent('EXPRESO ' + kind)}&body=${encodeURIComponent(msg)}`;
  result.innerHTML = `
    <span class="tick" aria-hidden="true">${ICON('check')}</span>
    <h3 tabindex="-1">${sent ? 'Enquiry sent' : 'Enquiry ready'}</h3>
    <p class="lead">${sent ? `Thank you${name ? ', ' + esc(name) : ''}. RIT Enterprise will get back to you shortly.` : `Thank you${name ? ', ' + esc(name) : ''}. Here is what you entered. Send it to us on WhatsApp or by email and we will reply.`}</p>
    <dl class="sum">${rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="actions">
      <a class="btn btn-wa" href="#" data-wa data-wa-msg="${esc(msg)}">${ICON('wa')} Send on WhatsApp</a>
      ${sent ? '' : `<a class="btn btn-ghost" href="${esc(mail)}">${ICON('mail')} Send by email</a>`}
      <button class="btn btn-quiet" type="button" data-reset-form>New enquiry</button>
    </div>`;
  form.hidden = true; result.hidden = false;
  updateBindings();
  const h = $('h3', result); if (h) h.focus({ preventScroll: true });
  result.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'nearest' });
}
function initForms() {
  document.addEventListener('submit', e => {
    const form = e.target.closest('form[data-kind]');
    if (!form) return;
    e.preventDefault();
    submitForm(form);
  });
  document.addEventListener('input', e => {
    const f = e.target.closest('.field.err');
    if (f) setFieldError(f, $('input,select,textarea', f), '');
  });
  document.addEventListener('click', e => {
    const reset = e.target.closest('[data-reset-form]');
    if (reset) {
      const wrap = reset.closest('[data-form-wrap]');
      const form = $('form', wrap);
      form.reset(); form.hidden = false; $('[data-result]', wrap).hidden = true;
      clearFormErrors(form);
      const first = $('input,select,textarea', form); if (first) first.focus({ preventScroll: true });
    }
    const pre = e.target.closest('[data-prefill-type]');
    if (pre) {
      $('#w-type').value = pre.dataset.prefillType;
      const form = $('#form-wholesale');
      if (form.hidden) $('[data-reset-form]', form.closest('[data-form-wrap]')).click();
      form.scrollIntoView({ behavior: RM.matches ? 'auto' : 'smooth', block: 'center' });
      setTimeout(() => $('#w-name').focus({ preventScroll: true }), 350);
    }
  });
}

/* 10 FAQ ------------------------------------------------------------------ */
function initFaq() {
  const list = $('#faq-list');
  if (!list) return;
  list.innerHTML = FAQS.map((f, i) => `
    <div class="faq-item">
      <h3><button class="faq-q" type="button" id="fq-${i}" aria-expanded="false" aria-controls="fa-${i}"><span>${esc(f.q)}</span><span class="plus" aria-hidden="true"></span></button></h3>
      <div class="faq-a" id="fa-${i}" role="region" aria-labelledby="fq-${i}" inert><div><p>${withPlaceholders(f.a)}</p></div></div>
    </div>`).join('');
  const toggle = b => {
    const item = b.closest('.faq-item');
    const open = !item.classList.contains('open');
    item.classList.toggle('open', open);
    b.setAttribute('aria-expanded', String(open));
    $('.faq-a', item).toggleAttribute('inert', !open);
  };
  const qs = $$('.faq-q', list);
  qs.forEach(b => b.addEventListener('click', () => toggle(b)));
  if (qs[0]) toggle(qs[0]);       /* the first answer starts open */
}

/* 11 MODAL + LIGHTBOX ----------------------------------------------------- */
let lastFocus = null;
function openModal(modelKey) {
  const modal = $('#modal');
  lastFocus = document.activeElement;
  const wrap = $('[data-form-wrap]', modal);
  const form = $('#form-quick');
  clearFormErrors(form);
  if (form.hidden) { form.reset(); form.hidden = false; $('[data-result]', wrap).hidden = true; }
  $('#q-model').value = MODEL_NAMES[modelKey] || 'Not sure yet';
  modal.hidden = false;
  requestAnimationFrame(() => modal.classList.add('show'));
  document.body.classList.add('lock');
  closeMenu();
  setTimeout(() => $('#q-name').focus({ preventScroll: true }), 60);
}
function closeModal() {
  const modal = $('#modal');
  if (!modal || modal.hidden) return;
  clearFormErrors($('#form-quick'));
  modal.classList.remove('show');
  modal.hidden = true;
  document.body.classList.remove('lock');
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}
let lbFocus = null;
function openLightbox(src, alt, from) {
  const lb = $('#lightbox');
  lbFocus = from || document.activeElement;
  $('img', lb).src = src; $('img', lb).alt = alt || '';
  lb.hidden = false;
  document.body.classList.add('lock');
  $('#lightbox-close').focus({ preventScroll: true });
}
function closeLightbox() {
  const lb = $('#lightbox');
  if (lb.hidden) return;
  lb.hidden = true;
  if ($('#modal').hidden) document.body.classList.remove('lock');
  if (lbFocus && lbFocus.focus) lbFocus.focus({ preventScroll: true });
}
function initOverlays() {
  document.addEventListener('click', e => {
    const o = e.target.closest('[data-open-enquiry]');
    if (o) { e.preventDefault(); openModal(o.dataset.openEnquiry); }
  });
  $('#modal-close').addEventListener('click', closeModal);
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  $('#lightbox').addEventListener('click', e => { if (e.target.tagName !== 'IMG') closeLightbox(); });
  $('#lightbox-close').addEventListener('click', closeLightbox);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!$('#lightbox').hidden) closeLightbox();
      else if (!$('#modal').hidden) closeModal();
      else closeMenu();
    }
    if (e.key === 'Tab') {
      const box = !$('#lightbox').hidden ? $('#lightbox') : !$('#modal').hidden ? $('#modal') : null;
      if (!box) return;
      const f = $$('button,input,select,textarea,a[href]', box).filter(x => !x.closest('[hidden]') && !x.disabled);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
}

/* 12 MOTION --------------------------------------------------------------- */
let io = null;
function observeReveals(root = document) {
  const els = $$('.rv:not(.in)', root);
  if (!('IntersectionObserver' in window) || RM.matches) { els.forEach(el => el.classList.add('in')); return; }
  if (!io) io = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  els.forEach(el => io.observe(el));
}

/* On phones the floating WhatsApp button hides while the hero (which has its
   own buttons) is mostly on screen. The CSS for .is-hidden only exists inside
   the phone media query, so larger screens are not affected. */
function initWaFloat() {
  const fab = $('.wa-float'), hero = $('#home');
  if (!fab || !hero || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(([en]) => {
    fab.classList.toggle('is-hidden', en.isIntersecting && en.intersectionRatio > 0.35);
  }, { threshold: [0, 0.35, 0.7, 1] }).observe(hero);
}

/* 13 BOOT ----------------------------------------------------------------- */
function boot() {
  document.documentElement.classList.add('js');

  /* old single-page links such as index.html#cargo-loader still work */
  const legacy = safeHash();
  if (!IS_DETAIL && legacy && Object.prototype.hasOwnProperty.call(MODELS, legacy)) { location.replace(`${legacy}.html`); return; }

  if (IS_DETAIL) {
    initDetail();
  } else {
    initModels();
    initFaq();
    initStory();
    initEnquiryTabs();
    initHero();
    initWaFloat();
  }
  initNav();
  initOverlays();
  initForms();
  updateBindings();
  observeReveals();

  /* sections are laid out by now: land on a #section in the address, if any */
  if (!IS_DETAIL && legacy) {
    const t = document.getElementById(legacy);
    if (t) requestAnimationFrame(() => t.scrollIntoView());
  }
}
boot();
