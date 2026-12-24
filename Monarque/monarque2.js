(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine   = matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce) return;

  document.documentElement.classList.add('js-ready');

  /* ---------- 1. Split hero title into letters ---------- */
  const heroText = document.querySelector('.hero-text');
  if (heroText) {
    const text = heroText.textContent.trim();
    heroText.setAttribute('aria-label', text);
    heroText.textContent = '';
    [...text].forEach((ch, i) => {
      const s = document.createElement('span');
      s.className = 'char';
      s.textContent = ch;
      s.style.setProperty('--i', i);
      s.setAttribute('aria-hidden', 'true');
      heroText.appendChild(s);
    });
  }

  /* ---------- 2. Count-up numbers ---------- */
  const STATS = '.main-stats, .mid-stats, .left-stats, .display-stats, .display-stats-mid';
  document.querySelectorAll(STATS).forEach(el => {
    const m = el.textContent.trim().match(/^(\D*)(\d+(?:\.\d+)?)(\D*)$/);
    if (!m) return;
    el._count = { pre: m[1], n: parseFloat(m[2]), suf: m[3] };
    el.textContent = m[1] + '0' + m[3];
  });

  const countUp = el => {
    const { pre, n, suf } = el._count;
    const dur = 2200, t0 = performance.now();
    const tick = t => {
      const p = Math.min((t - t0) / dur, 1);
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);   // easeOutExpo
      el.textContent = pre + Math.round(n * eased) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  /* ---------- 3. Scroll reveals ---------- */
  const REVEAL = [
    STATS,
    '.main-super-text', '.main-text', '.main-text-2', '.about-btn',
    '.left-discrp', '.mid-discrp', '.right-discrp',
    '.stats-title', '.stats-title-mid', '.stats-title-left',
    '.listing-top-text', '.listing-title', '.listing-discp', '.book-btn',
    '.listing-price', '.listing-price-2',
    '.selecting-text', '.owner-text-1', '.owner-text', '.owner-image',
    '.owner-name', '.owner-dscp', '.selecting-house-name-1',
    '.selecting-house-price-1', '.selecting-house-btn-1', '.more-btn',
    '[class^="display-text"]', '[class^="display-stats-num"]',
    '.join-monarque-title-text', '.join-monarque-discp', '.join-monarque-btn',
    '.join-monarque-dscp', '.join-monarque-visit-btn',
    '.news-title-text', '.news-dscp-text', '.news-dscp-text-2',
    '.news-date-text', '.news-date-text-2nd', '.news-more-text',
    '.news-readmore', '.news-readmore-2nd',
    '.contact-monarque', '.contact-monarque-btn',
    '.footer-2nd-text', '.footer-dscp-text', '.footer-email-btn',
    '.footer-sub-btn', '.footer-menu div', '.rights-text', '.developer-text'
  ];

  const REVEAL_IMG = [
    '.hero-image-3', '.main-image', '.selecting-img', '.mid-selecting-img',
    '.right-selecting-img', '.house-image-owner', '.display-image-1',
    '.display-image-2', '.monarque-news-image', '.monarque-news-image-2nd',
    '.monarque-news-image-3rd', '.monarque-map',
    '.monarque-footer-text', '.Monarque-logo-2'
  ];

  const io = new IntersectionObserver(entries => {
    let i = 0;
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.style.setProperty('--d', (i++ * 0.09) + 's');   // stagger items that appear together
      el.classList.add('in-view');
      if (el._count) countUp(el);
      io.unobserve(el);

      // hand control back to your normal CSS (hover etc.) once the animation is done
      const done = e => {
        if (e.target !== el) return;
        el.classList.remove('reveal', 'reveal-img', 'in-view');
        el.style.removeProperty('--d');
        el.removeEventListener('animationend', done);
      };
      el.addEventListener('animationend', done);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  document.querySelectorAll(REVEAL.join(',')).forEach(el => { el.classList.add('reveal'); io.observe(el); });
  document.querySelectorAll(REVEAL_IMG.join(',')).forEach(el => { el.classList.add('reveal-img'); io.observe(el); });

  /* ---------- 4. Scroll progress bar + parallax ---------- */
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);

  const parallax = [...document.querySelectorAll('.listing-image-1, .join-monarque-image')];
  let ticking = false;

  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;

      parallax.forEach(img => {
        const r = img.parentElement.getBoundingClientRect();
        const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        const y = Math.max(-45, Math.min(45, p * -60));
        img.style.setProperty('--py', y + 'px');
      });
      ticking = false;
    });
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 5. Cursor ring + magnetic buttons (mouse devices only) ---------- */
  if (!fine) return;

  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  document.body.appendChild(ring);

  let mx = innerWidth / 2, my = innerHeight / 2, x = mx, y = my;
  addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; ring.classList.add('visible'); });
  document.addEventListener('mouseleave', () => ring.classList.remove('visible'));

  (function loop() {
    x += (mx - x) * 0.18;
    y += (my - y) * 0.18;
    ring.style.translate = `${x}px ${y}px`;
    requestAnimationFrame(loop);
  })();

  const INTERACTIVE = [
    'a', 'button', 'input', '.hamburg-menu', '.book-btn', '.selecting-house-btn-1',
    '.join-monarque-btn', '.join-monarque-visit-btn', '.contact-monarque-btn',
    '.news-readmore', '.news-readmore-2nd', '.news-more-image', '.footer-menu div'
  ].join(',');

  document.addEventListener('mouseover', e => {
    ring.classList.toggle('active', !!e.target.closest(INTERACTIVE));
  });

  const MAGNETIC = '.get-home-btn, .about-btn, .more-btn, .join-monarque-btn, ' +
                   '.contact-monarque-btn, .footer-sub-btn, .left-btn, .right-btn, .hamburg-menu';

  document.querySelectorAll(MAGNETIC).forEach(el => {
    el.addEventListener('mousemove', e => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - r.left - r.width / 2) * 0.35;
      const dy = (e.clientY - r.top - r.height / 2) * 0.35;
      el.style.translate = `${dx}px ${dy}px`;
    });
    el.addEventListener('mouseleave', () => { el.style.translate = ''; });
  });
})();