/* Niko The Barber · interacciones */
(() => {
  const WA = '525617551931';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isDesk = () => matchMedia('(min-width: 861px)').matches;
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const body = document.body;

  /* ---------- horario (hora de Cancún) ---------- */
  const HOURS = { 0: null, 1: [10, 20], 2: [10, 20], 3: [10, 20], 4: [10, 20], 5: [10, 20], 6: [10, 20] };
  (function status() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Cancun', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[parts.find(p => p.type === 'weekday').value];
    const h = +parts.find(p => p.type === 'hour').value % 24 + (+parts.find(p => p.type === 'minute').value) / 60;
    const today = $(`.hours [data-d="${wd}"]`); if (today) today.classList.add('is-today');
    const r = HOURS[wd], el = $('#status'), t = $('.status__txt', el);
    if (r && h >= r[0] && h < r[1]) { el.classList.add('is-open'); t.textContent = `Abierto ahora · cierra a las ${r[1]}:00`; }
    else { el.classList.add('is-closed'); t.textContent = 'Cerrado ahora · agenda por WhatsApp'; }
  })();

  /* ---------- arma tu cita ---------- */
  const rows = $$('.menu__row'), cart = $('#cart'), cartBtn = $('#cartBtn');
  const fmt = n => '$' + n.toLocaleString('es-MX');
  function updateCart() {
    const sel = rows.filter(r => r.getAttribute('aria-pressed') === 'true');
    const total = sel.reduce((a, r) => a + +r.dataset.price, 0);
    $('.cart__count').textContent = sel.length === 1 ? '1 servicio' : `${sel.length} servicios`;
    const tEl = $('.cart__total');
    if (window.gsap && !reduce) {
      const o = { v: parseInt(tEl.textContent.replace(/\D/g, '')) || 0 };
      gsap.to(o, { v: total, duration: .5, ease: 'power2.out', onUpdate: () => tEl.textContent = fmt(Math.round(o.v)) });
    } else tEl.textContent = fmt(total);
    const lines = sel.map(r => `• ${r.dataset.name} ($${r.dataset.price})`).join('\n');
    const msg = `Hola Niko, quiero agendar una cita para:\n${lines}\nTotal: ${fmt(total)} MXN\n¿Qué horario tienes disponible?`;
    cartBtn.href = `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
    cart.classList.toggle('is-on', sel.length > 0);
    body.classList.toggle('cart-open', sel.length > 0);
  }
  rows.forEach(r => r.addEventListener('click', () => {
    r.setAttribute('aria-pressed', r.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    updateCart();
    if (window.gsap && !reduce) {
      gsap.fromTo($('.menu__add', r), { filter: 'blur(3px)', scale: .7 }, { filter: 'blur(0px)', scale: 1, duration: .35, ease: 'back.out(3)', clearProps: 'filter,scale' });
      gsap.fromTo('.cart__total', { scale: 1.25, color: '#ffffff' }, { scale: 1, color: '#f6d27c', duration: .5, ease: 'back.out(2.5)', transformOrigin: 'left center' });
    }
  }));

  /* ---------- lightbox ---------- */
  const lb = $('#lb'), lbImg = $('img', lb), lbCap = $('.lb__cap', lb);
  $$('.shot').forEach(s => s.addEventListener('click', () => {
    if (s.dataset.dragged === '1') return;
    lbImg.src = $('img', s).src; lbImg.alt = $('img', s).alt; lbCap.textContent = $('figcaption', s).textContent;
    lb.hidden = false; window.__lenis && window.__lenis.stop();
  }));
  const closeLb = () => { lb.hidden = true; window.__lenis && window.__lenis.start(); };
  lb.addEventListener('click', e => { if (e.target !== lbImg) closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  /* ---------- fallback sin animaciones ---------- */
  const fab = $('.fab');
  if (reduce || !window.gsap) {
    body.classList.remove('is-loading');
    $('.loader') && $('.loader').remove();
    $$('.hero [data-in]').forEach(e => e.removeAttribute('data-in'));
    fab.classList.add('is-on');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  /* ---------- smooth scroll ---------- */
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true, syncTouch: false });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href'); if (id.length < 2) { e.preventDefault(); lenis.scrollTo(0); return; }
    const t = $(id); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -10 }); }
  }));

  /* ---------- marcar elementos de entrada del hero ---------- */
  ['.eyebrow', '.hero__sub', '.hero__ctas', '.hero__facts'].forEach(s => $(`.hero ${s}`).setAttribute('data-in', ''));

  /* ---------- preloader + intro ---------- */
  const count = $('.loader__count b'), cnt = { v: 0 };
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' } });
  intro
    .to('.loader__word span', { y: 0, duration: 1, stagger: .07 })
    .to('.loader__bar i', { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, .2)
    .to(cnt, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: () => count.textContent = Math.round(cnt.v) }, .2)
    .to('.loader__word span', { y: '-105%', duration: .7, stagger: .05, ease: 'expo.in' }, '+=.1')
    .to('.loader__bar, .loader__count', { opacity: 0, duration: .3 }, '<')
    .to('.loader', { clipPath: 'inset(0 0 100% 0)', duration: .9, ease: 'expo.inOut' }, '-=.25')
    .add(() => { $('.loader').remove(); body.classList.remove('is-loading'); lenis.start(); })
    // la foto sube y luego una "línea de máquina" baja dejando color: el fade
    .to('.hero__media', { clipPath: isDesk() ? 'inset(0% 0 0 0 round 28px)' : 'inset(0% 0 0 0)', duration: 1.3, ease: 'expo.inOut' }, '-=.55')
    .fromTo('.hero__img img', { scale: 1.25 }, { scale: 1, duration: 2, ease: 'expo.out' }, '<')
    .to('.hero__title .word', { y: 0, duration: 1.2, stagger: .1 }, '-=.9')
    .set('.hero__scan', { opacity: 1 }, '-=.6')
    .fromTo('.hero__scan', { top: '0%' }, { top: '100%', duration: 1.4, ease: 'power2.inOut' }, '-=.6')
    .fromTo('.hero__img--mono', { clipPath: 'inset(0% 0 0 0)' }, { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'power2.inOut' }, '<')
    .to('.hero__scan', { opacity: 0, duration: .3 })
    .to('.hero [data-in]', { opacity: 1, y: 0, duration: 1, stagger: .08 }, '-=1.9');

  /* ---------- hero parallax ---------- */
  gsap.to('.hero__img img', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__content', { yPercent: -18, opacity: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: true } });

  /* ---------- nav ---------- */
  const nav = $('.nav'); let lastY = 0;
  lenis.on('scroll', ({ scroll }) => {
    nav.classList.toggle('is-scrolled', scroll > 40);
    nav.classList.toggle('is-hidden', scroll > lastY && scroll > 500 && !cart.classList.contains('is-on'));
    lastY = scroll;
    fab.classList.toggle('is-on', scroll > innerHeight * .7);
  });

  /* ---------- marquee reacciona a la velocidad ---------- */
  const mq = gsap.to('.marquee__track', { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
  let dir = 1;
  ScrollTrigger.create({
    onUpdate(self) {
      const v = self.getVelocity();
      if (Math.abs(v) > 20) dir = v > 0 ? 1 : -1;
      gsap.to(mq, { timeScale: dir * (1 + Math.min(Math.abs(v) / 400, 5)), duration: .25, overwrite: true });
      gsap.to(mq, { timeScale: dir, duration: 1.2, delay: .25, overwrite: false });
    }
  });

  /* ---------- el detalle: la foto crece a pantalla completa y el texto se enciende ---------- */
  const frame = $('.detail__frame');
  const shade = document.createElement('div');
  shade.style.cssText = 'position:absolute;inset:0;background:#0b0a08;opacity:0;pointer-events:none';
  frame.appendChild(shade);
  const dtl = gsap.timeline({ scrollTrigger: { trigger: '.detail', start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true } });
  dtl.to(frame, { width: () => innerWidth, height: () => innerHeight, borderRadius: 0, ease: 'power2.inOut', duration: 1 })
     .to('.detail__frame img', { scale: 1, ease: 'none', duration: 1 }, 0)
     .to(shade, { opacity: .62, duration: .6 }, .45)
     .to('.detail__text span', { opacity: 1, stagger: .08, duration: .2, ease: 'none' }, .55);

  /* ---------- titulares y bloques que entran ---------- */
  $$('.h2, .lead, .visit__addr, .hours, .visit__ctas, .about__links, .menu__note').forEach(el => {
    gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  gsap.from('.menu li', { y: 30, opacity: 0, duration: .9, ease: 'expo.out', stagger: .07, scrollTrigger: { trigger: '.menu', start: 'top 85%' } });
  gsap.from('.final__title > span', { yPercent: 60, opacity: 0, duration: 1.2, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.final', start: 'top 75%' } });
  gsap.fromTo('.about__img img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.about__img', { clipPath: 'inset(20% 10% 20% 10% round 28px)', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.about', start: 'top 70%' } });
  gsap.from('.foot__big', { yPercent: 40, opacity: 0, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 95%' } });

  /* ---------- galería horizontal (escritorio) ---------- */
  const track = $('.gallery__track'), shots = $$('.shot'), counter = $('.gallery__count');
  const pad = n => String(n).padStart(2, '0');
  const total = shots.length;
  ScrollTrigger.matchMedia({
    '(min-width: 861px)': () => {
      const dist = () => track.scrollWidth - innerWidth;
      const tw = gsap.to(track, {
        x: () => -dist(), ease: 'none',
        scrollTrigger: {
          trigger: '.gallery', start: 'top top', end: () => '+=' + dist(), pin: '.gallery__pin', scrub: .8, invalidateOnRefresh: true,
          onUpdate: s => counter.textContent = `${pad(Math.min(total, 1 + Math.round(s.progress * (total - 1))))} / ${pad(total)}`
        }
      });
      shots.forEach(s => {
        gsap.fromTo($('img', s), { xPercent: -6 }, { xPercent: 6, ease: 'none', scrollTrigger: { trigger: s, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } });
      });
    },
    '(max-width: 860px)': () => {
      const onS = () => {
        const i = Math.round(track.scrollLeft / (shots[0].offsetWidth + 14));
        counter.textContent = `${pad(Math.min(total, i + 1))} / ${pad(total)}`;
      };
      track.addEventListener('scroll', onS, { passive: true });
      return () => track.removeEventListener('scroll', onS);
    }
  });

  /* ---------- vista previa flotante en servicios (escritorio) ---------- */
  if (fine) {
    const pv = $('.menu__preview'), pvImg = $('img', pv);
    const px = gsap.quickTo(pv, 'x', { duration: .6, ease: 'expo.out' }), py = gsap.quickTo(pv, 'y', { duration: .6, ease: 'expo.out' });
    rows.forEach(r => {
      r.addEventListener('mouseenter', () => { if (pvImg.getAttribute('src') !== r.dataset.img) pvImg.src = r.dataset.img; pv.classList.add('is-on'); });
      r.addEventListener('mouseleave', () => pv.classList.remove('is-on'));
      r.addEventListener('mousemove', e => { px(e.clientX + 40); py(e.clientY - 160); });
    });

    /* cursor */
    const cur = $('.cursor');
    const cx = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3' }), cy = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3' });
    addEventListener('mousemove', e => { cx(e.clientX); cy(e.clientY); cur.style.opacity = 1; });
    $$('[data-cursor="ver"]').forEach(el => { el.addEventListener('mouseenter', () => cur.classList.add('is-ver')); el.addEventListener('mouseleave', () => cur.classList.remove('is-ver')); });
    $$('a, button').forEach(el => { el.addEventListener('mouseenter', () => cur.classList.add('is-hide')); el.addEventListener('mouseleave', () => cur.classList.remove('is-hide')); });

    /* botones magnéticos */
    $$('.magnetic').forEach(b => {
      const mx = gsap.quickTo(b, 'x', { duration: .5, ease: 'elastic.out(1,.4)' }), my = gsap.quickTo(b, 'y', { duration: .5, ease: 'elastic.out(1,.4)' });
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); mx((e.clientX - r.left - r.width / 2) * .3); my((e.clientY - r.top - r.height / 2) * .4); });
      b.addEventListener('mouseleave', () => { mx(0); my(0); });
    });

    /* fotos de la galería con inclinación 3D */
    shots.forEach(s => {
      s.addEventListener('mousemove', e => { const r = s.getBoundingClientRect(); gsap.to(s, { rotateY: ((e.clientX - r.left) / r.width - .5) * 10, rotateX: -((e.clientY - r.top) / r.height - .5) * 10, transformPerspective: 800, duration: .5 }); });
      s.addEventListener('mouseleave', () => gsap.to(s, { rotateX: 0, rotateY: 0, duration: .8, ease: 'elastic.out(1,.5)' }));
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
