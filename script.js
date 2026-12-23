(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('yr').textContent = new Date().getFullYear();

  // split hero headline into words
  document.querySelectorAll('.split').forEach(el => {
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.append(t); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.textContent = t; w.append(i); frag.append(w);
          });
          n.replaceWith(frag);
        } else walk(n);
      });
    };
    walk(el);
    el.querySelectorAll('.w>span').forEach((s, k) => s.style.transitionDelay = (k * 0.06 + 0.1) + 's');
    requestAnimationFrame(() => setTimeout(() => el.classList.add('in'), 80));
  });

  // reveal on scroll with stagger
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, sibs = [...el.parentElement.children].filter(c => c.classList.contains('reveal'));
    el.style.transitionDelay = Math.min(sibs.indexOf(el), 6) * 0.08 + 's';
    el.classList.add('in'); io.unobserve(el);
  }), { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // counters
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.to, dec = +(el.dataset.dec || 0), t0 = performance.now(), d = 1800;
    const fmt = v => dec ? v.toFixed(dec) : Math.round(v).toLocaleString('en-IN');
    if (reduce) { el.textContent = fmt(to); cio.unobserve(el); return; }
    const step = t => { const p = Math.min((t - t0) / d, 1), k = 1 - Math.pow(1 - p, 4); el.textContent = fmt(to * k); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); cio.unobserve(el);
  }), { threshold: 0.6 });
  document.querySelectorAll('.count').forEach(el => cio.observe(el));

  // rotating languages
  const words = [...document.querySelectorAll('.rotator span')]; let r = 0;
  if (words.length) {
    words[0].classList.add('on');
    if (!reduce) setInterval(() => {
      words[r].classList.remove('on'); words[r].classList.add('off');
      const prev = words[r]; setTimeout(() => prev.classList.remove('off'), 650);
      r = (r + 1) % words.length; words[r].classList.add('on');
    }, 2000);
  }

  // scroll progress, nav hide/show, photo parallax
  const bar = document.querySelector('.progress'), nav = document.querySelector('.nav'), img = document.querySelector('.arch img');
  let last = 0;
  addEventListener('scroll', () => {
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${h > 0 ? y / h : 0})`;
    nav.classList.toggle('solid', y > 30);
    nav.classList.toggle('hide', y > last && y > 400); last = y;
    if (img && !reduce && y < innerHeight * 1.2) img.style.transform = `translateY(${-y * 0.12}px)`;
  }, { passive: true });

  if (reduce || matchMedia('(hover: none)').matches) {
    document.querySelectorAll('.flip').forEach(f => f.addEventListener('click', () => f.classList.toggle('on')));
    return;
  }
  // magnetic buttons
  document.querySelectorAll('.magnetic').forEach(b => {
    b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px,${(e.clientY - r.top - r.height / 2) * 0.35}px)`; });
    b.addEventListener('mouseleave', () => b.style.transform = '');
  });
  // 3D tilt on browser mockup
  document.querySelectorAll('.tilt').forEach(t => {
    t.addEventListener('mousemove', e => { const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; t.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
    t.addEventListener('mouseleave', () => t.style.transform = '');
  });
  document.querySelectorAll('.flip').forEach(f => f.addEventListener('click', () => f.classList.toggle('on')));
})();
