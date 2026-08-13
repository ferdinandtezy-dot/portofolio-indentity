const PROJECTS = [
  {title:"Poster Pemain Sepakbola", tag:"Sports", category:"sports"},
  {title:"Poster Game", tag:"Gaming", category:"gaming"},
  {title:"Poster Kartun", tag:"Illustration", category:"illustration"},
  {title:"Digital Imaging", tag:"Digital Art", category:"digital"},
  {title:"Desain Otomotif", tag:"Automotive", category:"automotive"},
  {title:"Desain Baru 1", tag:"New Art", category:"digital"},
  {title:"Desain Baru 2", tag:"New Art", category:"illustration"},
  {title:"Desain Baru 3", tag:"Illustration", category:"illustration"}
];

(function detectLowPower(){
  const low = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || window.matchMedia('(prefers-reduced-data: reduce)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (low) document.documentElement.classList.add('low-power');
})();

document.addEventListener('DOMContentLoaded', () => {
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);

  /* Loader */
  const loader = $('#loader');
  const hideLoader = () => { loader.classList.add('hide'); setTimeout(() => loader.remove(), 450); };
  if (document.readyState === 'complete') hideLoader();
  else window.addEventListener('load', () => setTimeout(hideLoader, 200), {once:true});

  /* Toast & Ripple */
  const toast = $('#toast');
  const showToast = msg => {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2200);
  };

  const addRipple = (el, e) => {
    const rect = el.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    ripple.className = 'ripple';
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size/2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size/2) + 'px';
    el.appendChild(ripple);
    setTimeout(() => ripple.remove(), 500);
  };
  $$('.btn-main, .btn-ghost, .filter-btn').forEach(btn => {
    btn.addEventListener('click', e => addRipple(btn, e));
  });

  /* Cursor Custom */
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches && !document.documentElement.classList.contains('low-power')) {
    const dot = $('#cursorDot'), ring = $('#cursorRing');
    let mx=0,my=0,rx=0,ry=0;
    document.addEventListener('mousemove', e => { mx=e.clientX; my=e.clientY; dot.style.transform=`translate(${mx}px,${my}px) translate(-50%,-50%)`; }, {passive:true});
    (function anim(){ rx+=(mx-rx)*.18; ry+=(my-ry)*.18; ring.style.transform=`translate(${rx}px,${ry}px) translate(-50%,-50%)`; requestAnimationFrame(anim); })();
    $$('a,button,.bento-card,.filter-btn,.faq-question,.service-card,.related-card').forEach(el => {
      el.addEventListener('mouseenter', () => ring.classList.add('hover'), {passive:true});
      el.addEventListener('mouseleave', () => ring.classList.remove('hover'), {passive:true});
    });
  } else { $('#cursorDot')?.remove(); $('#cursorRing')?.remove(); }

  /* 3D Tilt Effect on Desktop Hover */
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches && !document.documentElement.classList.contains('low-power')) {
    $$('.bento-card').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(800px) rotateY(${x*6}deg) rotateX(${-y*6}deg) translate(3px,3px)`;
      }, {passive:true});
      card.addEventListener('mouseleave', () => { card.style.transform = ''; }, {passive:true});
    });
  }

  /* Scroll Observer (Progress + Nav Link) */
  const progress = $('#scrollProgress');
  const backTop = $('#backTop');
  const sections = $$('section[id]');
  const navLinks = $$('.sidebar-links a, .mobile-menu a[data-section]');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const st = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? st / max : 0;
      progress.style.transform = `scaleX(${pct})`;
      backTop.classList.toggle('show', st > 480);
      
      let cur = 'home';
      for (let i = sections.length-1; i >= 0; i--) {
        if (st >= sections[i].offsetTop - 160) { cur = sections[i].id; break; }
      }
      navLinks.forEach(l => l.classList.toggle('active', l.dataset.section === cur));
      ticking = false;
    });
  }, {passive:true});
  backTop.addEventListener('click', () => window.scrollTo({top:0,behavior:'smooth'}));

  /* Mobile Menu */
  const ham = $('#hamburger'), menu = $('#mobileMenu');
  const toggleMenu = open => {
    menu.classList.toggle('open', open);
    ham.classList.toggle('active', open);
    ham.setAttribute('aria-expanded', open);
    menu.setAttribute('aria-hidden', !open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  ham.addEventListener('click', () => toggleMenu(!menu.classList.contains('open')));
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => toggleMenu(false)));

  /* IO Animation (Reveal, Bar, Stats) */
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const t = e.target;
      if (t.classList.contains('reveal') || t.classList.contains('reveal-left') || t.classList.contains('reveal-right')) {
        t.classList.add('active'); io.unobserve(t); return;
      }
      if (t.classList.contains('skills-grid')) {
        t.querySelectorAll('.skill-bar-fill').forEach(bar => {
          bar.style.setProperty('--p', (bar.dataset.width||80)/100);
          bar.classList.add('animated');
        });
        io.unobserve(t); return;
      }
      if (t.id === 'heroStats') {
        t.querySelectorAll('.stat-num').forEach(num => {
          const target = +num.dataset.target;
          const start = performance.now();
          const step = now => {
            const p = Math.min((now-start)/1100, 1);
            const ease = 1 - Math.pow(1-p, 3);
            num.textContent = Math.floor(ease * target) + (target >= 30 ? '+' : '');
            if (p < 1) requestAnimationFrame(step);
            else num.textContent = target + (target >= 30 ? '+' : (target === 8 ? 'mo' : '+'));
          };
          requestAnimationFrame(step);
        });
        io.unobserve(t);
      }
    });
  }, {threshold:0.12, rootMargin:'0px 0px -30px 0px'});
  $$('.reveal,.reveal-left,.reveal-right,.skills-grid,#heroStats').forEach(el => io.observe(el));

  /* IO Video Autoplay (Hemat Memori) */
  const videoIO = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const v = e.target;
      if (e.isIntersecting) {
        if (v.dataset.src && !v.src) { v.src = v.dataset.src; v.load(); }
        if (v.classList.contains('lazy-video')) v.play().catch(()=>{});
      } else v.pause();
    });
  }, {rootMargin:'120px'});
  $$('video[data-src]').forEach(v => videoIO.observe(v));
  $$('.lazy-video').forEach(v => {
    v.style.cursor = 'pointer';
    v.addEventListener('click', () => v.paused ? v.play() : v.pause());
  });
  $$('.video-play-overlay').forEach(ov => {
    const play = () => {
      const video = document.getElementById(ov.dataset.video);
      if (!video) return;
      if (!video.src && video.dataset.src) { video.src = video.dataset.src; video.load(); }
      if (video.paused) {
        $$('video').forEach(v => { if (v !== video) v.pause(); });
        video.play(); ov.style.opacity = '0';
        video.onpause = () => ov.style.opacity = '1';
        video.onended = () => ov.style.opacity = '1';
      } else { video.pause(); ov.style.opacity = '1'; }
    };
    ov.addEventListener('click', play);
  });

  /* Filter Galeri */
  const cards = $$('.bento-card');
  const emptyEl = $('#bentoEmpty');
  const filterLoading = $('#filterLoading');
  $$('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterLoading.classList.add('show');
      const f = btn.dataset.filter;
      setTimeout(() => {
        let visible = 0;
        cards.forEach(c => {
          const match = f === 'all' || c.dataset.category === f;
          c.classList.toggle('hidden', !match);
          if (match) visible++;
        });
        emptyEl.classList.toggle('show', visible === 0);
        filterLoading.classList.remove('show');
      }, 180);
    });
  });

  /* ═══ MODAL POP-UP TENGAH LAYAR & SIMPEL ═══ */
  const modal = $('#projectModal');
  const modalImg = $('#modalImg');
  const modalTitle = $('#modalTitle');
  const modalTag = $('#modalTag');
  const modalClose = $('#modalClose');

  const openModal = (idx) => {
    const p = PROJECTS[idx];
    if (!p) return;
    
    // Cari source gambar dari elemen yang di-klik
    const cardEl = $$('.bento-card')[idx];
    const imgSrc = cardEl.querySelector('img').src;
    
    modalImg.src = imgSrc;
    modalTitle.textContent = p.title;
    modalTag.textContent = p.tag;

    modal.hidden = false;
    requestAnimationFrame(() => modal.classList.add('open'));
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.remove('open');
    setTimeout(() => { modal.hidden = true; document.body.style.overflow = ''; }, 280);
  };

  // Event Listener Klik Buka Modal
  cards.forEach(c => {
    c.addEventListener('click', () => openModal(+c.dataset.project));
  });

  // Event Listener Klik Tutup Modal
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  /* FAQ Accordion */
  $$('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      const open = item.classList.contains('open');
      $$('.faq-item').forEach(i => { i.classList.remove('open'); i.querySelector('.faq-question').setAttribute('aria-expanded','false'); });
      if (!open) { item.classList.add('open'); btn.setAttribute('aria-expanded','true'); }
    });
  });
});
