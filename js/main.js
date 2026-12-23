/* DreamSculpt Partner Clinics · main.js */
{
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const store = {
    get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };

  /* ---------- loading screen ---------- */
  const loader = $('.loader');
  const bar = loader && $('.loader-bar', loader);
  const heroTitle = $('.h1');
  const startPage = () => {
    heroTitle && heroTitle.classList.add('go');
    $$('.hero .reveal, .page-hero .reveal').forEach(el => el.classList.add('in'));
  };
  if (loader && !reduce) {
    const seen = store.get('ds-seen');
    const minTime = seen ? 450 : 1900;
    const t0 = performance.now();
    let p = 0;
    const tick = setInterval(() => { p = Math.min(p + (1 - p) * .18, .92); bar && bar.style.setProperty('--lp', p); }, 120);
    const finish = () => {
      const wait = Math.max(0, minTime - (performance.now() - t0));
      setTimeout(() => {
        clearInterval(tick); bar && bar.style.setProperty('--lp', 1);
        setTimeout(() => { loader.classList.add('done'); setTimeout(startPage, 250); }, 280);
        store.set('ds-seen', '1');
      }, wait);
    };
    if (document.readyState === 'complete') finish(); else addEventListener('load', finish, { once: true });
    setTimeout(finish, 4500); // never block longer than this
  } else {
    loader && loader.remove();
    startPage();
  }

  /* ---------- page transition curtain ---------- */
  const curtain = $('.curtain');
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || !curtain || reduce || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank' || a.classList.contains('zoom')) return;
    const href = a.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || /^https?:/.test(href)) return;
    const url = new URL(href, location.href);
    if (url.pathname === location.pathname) return;
    e.preventDefault();
    curtain.classList.add('on');
    setTimeout(() => { location.href = url.href; }, 650);
  });
  addEventListener('pageshow', e => { if (e.persisted && curtain) curtain.classList.remove('on'); });

  /* ---------- header: solid on scroll, hide on scroll down ---------- */
  const header = $('.site-header');
  const progress = $('.progress');
  const toTop = $('.to-top');
  const mbar = $('.mbar');
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    const sp = max > 0 ? y / max : 0;
    root.style.setProperty('--sp', sp.toFixed(4));
    if (progress) progress.style.setProperty('--sp', sp.toFixed(4));
    if (toTop) { toTop.style.setProperty('--sp', sp.toFixed(4)); toTop.classList.toggle('show', y > innerHeight * .8); }
    if (mbar) mbar.classList.toggle('show', y > innerHeight * .6 && sp < .97);
    if (header) {
      header.classList.toggle('scrolled', y > 30);
      const menuOpen = document.body.classList.contains('locked');
      header.classList.toggle('hide', !menuOpen && y > 300 && y > lastY + 4);
      if (y < lastY - 4) header.classList.remove('hide');
    }
    lastY = y;
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop && toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  /* smooth in-page links */
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', id);
  }));

  /* ---------- mobile drawer ---------- */
  const menuBtn = $('.menu-btn');
  const drawer = $('#drawer');
  const setMenu = (open) => {
    if (!drawer || !menuBtn) return;
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('locked', open);
    if (open) {
      drawer.hidden = false;
      header.classList.remove('hide'); header.classList.add('scrolled');
      requestAnimationFrame(() => requestAnimationFrame(() => drawer.classList.add('open')));
      setTimeout(() => { const f = $('a', drawer); f && f.focus({ preventScroll: true }); }, 300);
    } else {
      drawer.classList.remove('open');
      setTimeout(() => { if (!drawer.classList.contains('open')) drawer.hidden = true; }, 800);
      onScroll();
    }
  };
  menuBtn && menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  drawer && $$('a', drawer).forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape' && menuBtn && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false); menuBtn.focus(); } });
  matchMedia('(min-width: 1081px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

  /* ---------- reveal on scroll ---------- */
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(en => { if (en.isIntersecting) { const t = en.target; t.classList.add('in'); revealObs.unobserve(t); setTimeout(() => t.classList.add('settled'), 1700); } });
  }, { rootMargin: '0px 0px -10% 0px', threshold: .08 });
  $$('.reveal, .reveal-x, .img-reveal').forEach(el => { if (!el.closest('.hero') && !el.closest('.page-hero')) revealObs.observe(el); });

  /* ---------- active nav link ---------- */
  const navLinks = $$('.nav a[href^="#"], .legal-toc a[href^="#"]');
  if (navLinks.length) {
    const navObs = new IntersectionObserver((entries) => {
      entries.forEach(en => {
        if (en.isIntersecting) navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    navLinks.forEach(a => { const s = $(a.getAttribute('href')); s && navObs.observe(s); });
  }

  /* ---------- video helpers ---------- */
  const isSmall = () => matchMedia('(max-width: 700px), (orientation: portrait) and (max-width: 900px)').matches;
  const bgVideo = (v, opts = {}) => {
    if (!v || reduce) return;
    const pick = () => (isSmall() && v.dataset.srcMobile ? v.dataset.srcMobile : v.dataset.src);
    const load = () => {
      const src = pick();
      if (v.dataset.cur === src) return;
      v.dataset.cur = src; v.src = src; v.load();
      v.addEventListener('canplay', () => { v.classList.add('ready'); v.play().catch(() => {}); }, { once: true });
    };
    if (opts.lazy) {
      new IntersectionObserver(([en]) => { if (en.isIntersecting) { load(); v.play().catch(() => {}); } else v.pause(); }, { rootMargin: '200px' }).observe(v);
    } else {
      load();
      new IntersectionObserver(([en]) => { en.isIntersecting ? v.play().catch(() => {}) : v.pause(); }).observe(v);
    }
    matchMedia('(max-width: 700px)').addEventListener('change', () => { if (v.dataset.cur) load(); });
  };
  bgVideo($('.hero-video'));
  bgVideo($('.cta-video'), { lazy: true });

  /* hero parallax */
  const heroCopy = $('.hero .hero-copy');
  const heroMedia = $('.hero .hero-media');
  if (heroCopy && !reduce) {
    addEventListener('scroll', () => {
      const y = scrollY, h = innerHeight;
      if (y > h) return;
      heroCopy.style.transform = `translateY(${y * .18}px)`;
      heroCopy.style.opacity = String(Math.max(0, 1 - y / (h * .85)));
      if (heroMedia) heroMedia.style.transform = `translateY(${y * .3}px)`;
    }, { passive: true });
  }

  /* arched video sound toggle */
  const av = $('.arch-video'), sb = $('.sound-btn');
  if (av && sb) {
    sb.addEventListener('click', () => {
      av.muted = !av.muted;
      if (!av.muted) { av.currentTime = 0; av.play().catch(() => {}); }
      sb.setAttribute('aria-pressed', String(!av.muted));
      sb.setAttribute('aria-label', av.muted ? 'Turn sound on' : 'Turn sound off');
    });
    new IntersectionObserver(([en]) => { if (!en.isIntersecting) av.pause(); else if (!reduce) av.play().catch(() => {}); }).observe(av);
  }

  /* academy film */
  const fv = $('.film-video');
  if (fv && !reduce) {
    new IntersectionObserver(([en]) => {
      if (en.isIntersecting) { fv.preload = 'auto'; fv.play().catch(() => {}); } else fv.pause();
    }, { threshold: .2 }).observe(fv);
  }

  /* ---------- image parallax inside cards ---------- */
  const pImgs = $$('.parallax');
  if (pImgs.length && !reduce) {
    const upd = () => pImgs.forEach(img => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      img.style.setProperty('--py', `${(-6 - p * 10).toFixed(2)}%`);
    });
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* ---------- journey progress ---------- */
  const journey = $('.journey');
  if (journey) {
    const upd = () => {
      const r = journey.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * .8 - r.top) / (innerHeight * .6)));
      journey.style.setProperty('--p', p.toFixed(3));
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  }

  /* ---------- counters ---------- */
  const countObs = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    const el = en.target, to = +el.dataset.to, t0 = performance.now(), dur = 1600;
    countObs.unobserve(el);
    if (reduce) { el.textContent = to; return; }
    const step = now => { const k = Math.min(1, (now - t0) / dur); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
    el.textContent = '0'; requestAnimationFrame(step);
  }), { threshold: .6 });
  $$('.count').forEach(el => countObs.observe(el));

  /* ---------- desktop-only premium effects ---------- */
  if (finePointer && !reduce) {
    /* custom cursor */
    const cur = $('.cursor'), dot = $('.cursor-dot');
    if (cur && dot) {
      let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
      document.body.classList.add('has-cursor');
      addEventListener('mousemove', e => { x = e.clientX; y = e.clientY; dot.style.transform = `translate(${x}px,${y}px)`; }, { passive: true });
      const loop = () => { cx += (x - cx) * .18; cy += (y - cy) * .18; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop); };
      loop();
      document.addEventListener('mouseover', e => {
        const reel = e.target.closest('.reel');
        const hit = e.target.closest('a, button, summary, .chip, input, select, label');
        cur.classList.toggle('label', !!reel);
        cur.dataset.label = reel ? 'Play' : '';
        cur.classList.toggle('hover', !reel && !!hit);
      });
      document.addEventListener('mouseleave', () => document.body.classList.remove('has-cursor'));
      document.addEventListener('mouseenter', () => document.body.classList.add('has-cursor'));
    }

    /* magnetic buttons */
    $$('.magnetic').forEach(b => {
      b.addEventListener('mousemove', e => {
        const r = b.getBoundingClientRect();
        b.style.setProperty('--bx', `${(e.clientX - r.left - r.width / 2) * .22}px`);
        b.style.setProperty('--by', `${(e.clientY - r.top - r.height / 2) * .35}px`);
      });
      b.addEventListener('mouseleave', () => { b.style.setProperty('--bx', '0px'); b.style.setProperty('--by', '0px'); });
    });

    /* card tilt + gold light */
    $$('.card').forEach(c => {
      const tilt = c.classList.contains('tilt');
      c.addEventListener('mousemove', e => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty('--mx', `${px * 100}%`); c.style.setProperty('--my', `${py * 100}%`);
        if (tilt) c.style.transform = `perspective(1000px) rotateX(${(.5 - py) * 5}deg) rotateY(${(px - .5) * 6}deg) translateY(-4px)`;
      });
      c.addEventListener('mouseleave', () => { c.style.transform = ''; });
    });

    /* emblem follows the pointer */
    const em = $('.tilt-img');
    if (em) {
      const box = em.parentElement;
      box.addEventListener('mousemove', e => {
        const r = box.getBoundingClientRect();
        em.style.transform = `rotateY(${((e.clientX - r.left) / r.width - .5) * 18}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 14}deg)`;
      });
      box.addEventListener('mouseleave', () => { em.style.transform = ''; });
    }
  }

  /* ---------- FAQ: one open at a time ---------- */
  $$('.faq').forEach(f => {
    const items = $$('details', f);
    items.forEach(d => d.addEventListener('toggle', () => { if (d.open) items.forEach(o => { if (o !== d) o.open = false; }); }));
  });

  /* ---------- reels carousel ---------- */
  const REELS = [
    ['endolift-abdomen', 'Endolift® on the abdomen'],
    ['dr-thomas-endolift-laser', 'How the Endolift® laser works'],
    ['endolift-body-qa', 'Endolift® body: your questions'],
    ['gold-incision-gluteal', 'Gold Incision® & gluteal contouring'],
    ['before-meets-after', 'Before meets after'],
    ['endolift-testimony', 'A patient’s Endolift® story'],
    ['dr-thomas-lasting-results', 'Lasting results, explained'],
    ['client-testimonial', 'Client testimonial']
  ];
  const reels = $('.reels');
  if (reels) {
    const only = (reels.dataset.reels || '').split(',').filter(Boolean);
    const list = only.length ? REELS.filter(r => only.includes(r[0])) : REELS;
    reels.innerHTML = list.map(([id, cap], i) => `
      <button class="reel reveal" style="--d:${(i % 4) * .08}s" type="button" data-video="assets/video/reels/${id}.mp4" data-cap="${cap}" aria-label="Play video with sound: ${cap}">
        <video class="reel-video" muted loop playsinline preload="none" aria-hidden="true" data-src="assets/video/reels/${id}.mp4"></video>
        <span class="reel-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z"/></svg></span>
        <span class="reel-cap">${cap}</span>
      </button>`).join('');
    $$('.reel', reels).forEach(r => revealObs.observe(r));

    /* autoplay muted previews only while a card is on screen */
    const playObs = new IntersectionObserver(entries => entries.forEach(en => {
      const v = en.target;
      if (en.isIntersecting) {
        if (!v.src) { v.src = v.dataset.src + '#t=0.1'; v.preload = 'auto'; }
        if (!reduce) v.play().then(() => v.closest('.reel').classList.add('playing')).catch(() => {});
      } else if (!v.paused) v.pause();
    }), { threshold: .05, rootMargin: '0px 200px 0px 200px' });
    $$('.reel-video', reels).forEach(v => {
      v.addEventListener('loadeddata', () => v.closest('.reel').classList.add('loaded'), { once: true });
      playObs.observe(v);
    });
    document.addEventListener('visibilitychange', () => { if (document.hidden) $$('.reel-video', reels).forEach(v => v.pause()); });

    const step = () => (reels.firstElementChild ? reels.firstElementChild.getBoundingClientRect().width + 20 : 280);
    $$('.car-btn').forEach(b => b.addEventListener('click', () => reels.scrollBy({ left: step() * Number(b.dataset.dir), behavior: reduce ? 'auto' : 'smooth' })));
    reels.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { reels.scrollBy({ left: step(), behavior: 'smooth' }); e.preventDefault(); }
      if (e.key === 'ArrowLeft') { reels.scrollBy({ left: -step(), behavior: 'smooth' }); e.preventDefault(); }
    });
  }

  /* ---------- lightbox ---------- */
  const lb = $('.lightbox'), lbv = $('.lb-video'), lbc = $('.lb-cap'), lbx = $('.lb-close');
  let lastFocus = null;
  const closeLb = () => {
    if (!lb || lb.hidden) return;
    lb.classList.remove('open'); lbv.pause();
    setTimeout(() => { lbv.removeAttribute('src'); lbv.load(); lb.hidden = true; }, 400);
    document.body.classList.remove('locked'); lastFocus && lastFocus.focus();
    if (!reduce) $$('.reel-video').forEach(v => { const r = v.getBoundingClientRect(); if (v.src && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight) v.play().catch(() => {}); });
  };
  document.addEventListener('click', e => {
    const r = e.target.closest('.reel');
    if (r && lb) {
      $$('.reel-video').forEach(v => v.pause());
      lastFocus = r; lbv.src = r.dataset.video; lbc.textContent = r.dataset.cap; lb.hidden = false;
      requestAnimationFrame(() => lb.classList.add('open'));
      document.body.classList.add('locked'); lbv.play().catch(() => {}); lbx.focus();
    }
  });
  lbx && lbx.addEventListener('click', closeLb);
  lb && lb.addEventListener('click', e => { if (e.target === lb) closeLb(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeLb(); });

  /* ---------- application form → GHL inbound webhook ----------
     Paste the URL from the GHL workflow trigger "Inbound Webhook" between the quotes below. */
  const GHL_WEBHOOK = 'https://services.leadconnectorhq.com/hooks/jCDrNKt1GhwIoVdOLG40/webhook-trigger/8f623b5a-4113-40e9-9d61-aea44ce6c798';
  const form = $('#partner-form');
  if (form) {
    /* GHL calendar (DS Discovery & Enrollment Call): loaded only when needed, so the page stays fast */
    const openCalendar = who => {
      const box = $('#book-call'); if (!box) return;
      box.hidden = false;
      const u = new URL(box.dataset.calendar);
      Object.entries(who || {}).forEach(([k, v]) => { if (v) u.searchParams.set(k, v); });
      const holder = box.querySelector('.book-frame');
      const old = holder.querySelector('iframe');
      if (old) { if (old.src !== u.href && who) old.src = u.href; return; }
      const fr = document.createElement('iframe');
      fr.id = 'ds-discovery-calendar'; fr.title = 'Book a free 15-minute Discovery and Enrollment Call'; fr.src = u.href;
      fr.addEventListener('load', () => { const w = holder.querySelector('.book-wait'); if (w) w.remove(); });
      holder.appendChild(fr);
      const sc = document.createElement('script'); sc.src = 'https://link.msgsndr.com/js/form_embed.js'; sc.async = true; document.body.appendChild(sc);
    };
    const opener = $('.book-open');
    if (opener) opener.addEventListener('click', () => {
      openCalendar();
      const t = $('#book-call-title'); t.focus({ preventScroll: true });
      t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      let ok = true;
      $$('[required]', form).forEach(f => { const bad = !f.checkValidity(); f.classList.toggle('bad', bad); if (bad && ok) { f.focus(); ok = false; } });
      if (!ok) return;
      const fd = new FormData(form);
      /* Bots only: the hidden field is filled AND the form is sent within 4 seconds. Browser autofill must never count as spam. */
      const spam = !!fd.get('ds_check') && performance.now() < 4000;
      const q = new URLSearchParams(location.search);
      const data = new URLSearchParams({
        first_name: fd.get('first_name') || '', last_name: fd.get('last_name') || '',
        email: fd.get('email') || '', phone: fd.get('phone') || '',
        designation: fd.get('designation') || '', specialty: fd.get('specialty') || '', experience: fd.get('experience') || '',
        sms_consent: fd.get('sms_consent') ? 'yes' : 'no', promo_consent: fd.get('promo_consent') ? 'yes' : 'no',
        sms_consent_text: fd.get('sms_consent') ? form.querySelector('[name=sms_consent] + span').textContent.trim() : '',
        lead_source: 'Website', lead_type: fd.get('experience') === 'Partner Clinic' ? 'Partner Clinic' : 'Provider',
        form_name: 'DreamSculpt Website - Begin Your Training Journey', page_url: location.href,
        utm_source: q.get('utm_source') || '', utm_medium: q.get('utm_medium') || '', utm_campaign: q.get('utm_campaign') || '',
        submitted_at: new Date().toISOString()
      });
      const finish = () => {
        form.hidden = true;
        const done = $('.form-ok'); done.hidden = false;
        if (!spam) openCalendar({ first_name: data.get('first_name'), last_name: data.get('last_name'), email: data.get('email'), phone: data.get('phone') });
        done.focus({ preventScroll: true }); done.scrollIntoView({ block: 'start' });
      };
      const btn = form.querySelector('[type=submit]'); btn.disabled = true;
      if (!GHL_WEBHOOK || spam) { finish(); return; }
      fetch(GHL_WEBHOOK, { method: 'POST', mode: 'no-cors', body: data }).catch(() => {}).finally(finish);
    });
    form.addEventListener('input', e => e.target.classList && e.target.classList.remove('bad'));
  }


  /* ---------- v3: headings reveal word by word ---------- */
  const splitObs = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('in'); splitObs.unobserve(en.target); }
  }), { rootMargin: '0px 0px -12% 0px' });
  $$('.wsplit').forEach(h => {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(t => {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
            const o = document.createElement('span'); o.className = 'sw';
            const w = document.createElement('span'); w.className = 'swi'; w.style.setProperty('--i', i++); w.textContent = t;
            o.appendChild(w); frag.appendChild(o);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'SUP') walk(n);
      });
    };
    walk(h);
    /* keep gold gradient on words inside .metal-text */
    $$('.metal-text .swi', h).forEach(w => w.classList.add('metal-text'));
    h.classList.add('ready');
    reduce ? h.classList.add('in') : splitObs.observe(h);
  });

  /* ---------- v3: gold dust ---------- */
  const dust = (canvas) => {
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, raf = 0, on = false;
    const n = innerWidth < 700 ? 34 : 70;
    const P = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.7 + .4, s: Math.random() * .35 + .08, d: Math.random() * 6.28, a: Math.random() }));
    const size = () => { const dpr = Math.min(devicePixelRatio || 1, 2); w = canvas.clientWidth; h = canvas.clientHeight; canvas.width = w * dpr; canvas.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    let t = 0;
    const draw = () => {
      t += .016; ctx.clearRect(0, 0, w, h); ctx.globalCompositeOperation = 'lighter';
      P.forEach(p => {
        p.y -= p.s / Math.max(h, 1) * 2.2; p.x += Math.sin(t * .6 + p.d) * .00025;
        if (p.y < -.03) { p.y = 1.03; p.x = Math.random(); }
        const tw = .3 + .7 * Math.abs(Math.sin(t * 1.1 + p.a * 7));
        const g = ctx.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, p.r * 4);
        g.addColorStop(0, `rgba(255,241,194,${.85 * tw})`); g.addColorStop(.4, `rgba(212,175,55,${.35 * tw})`); g.addColorStop(1, 'rgba(212,175,55,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r * 4, 0, 6.3); ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    new ResizeObserver(size).observe(canvas); size();
    new IntersectionObserver(([en]) => {
      on = en.isIntersecting;
      if (on && !raf && !document.hidden) draw(); else if (!on) { cancelAnimationFrame(raf); raf = 0; }
    }).observe(canvas);
    document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else if (on && !raf) draw(); });
  };
  if (!reduce) $$('.dust').forEach(dust);

  /* ---------- v3: watermark parallax ---------- */
  const marks = $$('.watermark');
  if (marks.length && !reduce) {
    const upd = () => marks.forEach(m => {
      const r = m.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      m.style.setProperty('--wy', `${(r.top * -.12).toFixed(1)}px`);
    });
    addEventListener('scroll', upd, { passive: true }); upd();
  }


  /* ---------- v3.3: click an image to view it full size ---------- */
  document.addEventListener('click', e => {
    const a = e.target.closest('a.zoom');
    if (!a) return;
    e.preventDefault();
    const box = document.createElement('div');
    box.className = 'img-zoom'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Image viewer');
    const img = document.createElement('img'); img.src = a.getAttribute('href'); img.alt = (a.querySelector('img') || {}).alt || '';
    const x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.textContent = '×';
    box.append(x, img); document.body.append(box); document.body.classList.add('locked');
    requestAnimationFrame(() => box.classList.add('open')); x.focus();
    const close = () => { box.classList.remove('open'); document.body.classList.remove('locked'); setTimeout(() => box.remove(), 400); a.focus(); document.removeEventListener('keydown', esc); };
    const esc = ev => { if (ev.key === 'Escape') close(); };
    x.addEventListener('click', close); box.addEventListener('click', ev => { if (ev.target === box) close(); });
    document.addEventListener('keydown', esc);
  });


  /* ---------- v3.5: partner emblems turn in 3D ---------- */
  $$('.emblem-duo').forEach(fig => {
    const imgs = $$('.duo-img', fig), dots = $$('.duo-dots i', fig), cap = $('.duo-cap', fig);
    if (imgs.length < 2) return;
    let i = 0, timer = 0, paused = false;
    const go = () => {
      const prev = imgs[i]; i = (i + 1) % imgs.length; const next = imgs[i];
      prev.classList.remove('is-on'); prev.classList.add('is-out');
      next.classList.remove('is-out'); void next.offsetWidth; next.classList.add('is-on');
      setTimeout(() => prev.classList.remove('is-out'), 1250);
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      if (cap) { cap.classList.add('fade'); setTimeout(() => { cap.textContent = next.dataset.cap || ''; cap.classList.remove('fade'); }, 380); }
      fig.classList.remove('sweep'); void fig.offsetWidth; fig.classList.add('sweep');
    };
    const start = () => { if (!timer) timer = setInterval(() => { if (!paused && !document.hidden) go(); }, 4800); };
    const stop = () => { clearInterval(timer); timer = 0; };
    fig.addEventListener('mouseenter', () => (paused = true));
    fig.addEventListener('mouseleave', () => (paused = false));
    new IntersectionObserver(([en]) => (en.isIntersecting ? start() : stop()), { threshold: .3 }).observe(fig);
  });

  /* ---------- v3.5: partner coins flip, with a gold spotlight ---------- */
  $$('.coin').forEach(coin => {
    coin.addEventListener('click', e => { if (e.target.closest('a')) return; coin.classList.toggle('flipped'); });
    coin.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('a')) { e.preventDefault(); coin.classList.toggle('flipped'); } });
    const back = $('.coin-face.back', coin);
    coin.addEventListener('pointermove', e => {
      const r = coin.getBoundingClientRect();
      back.style.setProperty('--mx', (100 - (e.clientX - r.left) / r.width * 100) + '%');
      back.style.setProperty('--my', ((e.clientY - r.top) / r.width * 100) + '%');
    });
  });

  /* ---------- year ---------- */
  $$('.year').forEach(y => (y.textContent = new Date().getFullYear()));
}
