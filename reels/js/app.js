(() => {
  // защита от показа сайта во фрейме на чужой странице (кликджекинг)
  if (window.top !== window.self) { try { window.top.location.href = window.location.href; } catch (e) { document.documentElement.style.display = 'none'; } }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (q, el = document) => el.querySelector(q);
  const $$ = (q, el = document) => [...el.querySelectorAll(q)];

  // ---------- reveal on scroll ----------
  const rvObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      rvObs.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  // ---------- count-up ----------
  const fmt = (n) => n.toLocaleString('ru-RU');
  const cntObs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      cntObs.unobserve(e.target);
      if (reduce) return;
      const el = e.target, target = +el.dataset.count, t0 = performance.now(), dur = 1400;
      const tick = (t) => {
        const p = Math.min((t - t0) / dur, 1), k = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(Math.round(target * k));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });

  // ---------- loader ----------
  const loader = $('.loader');
  const start = () => {
    $$('.rv').forEach((el) => rvObs.observe(el));
    $$('[data-count]').forEach((el) => cntObs.observe(el));
  };
  if (loader && !reduce) {
    const num = $('.loader-num', loader), bar = $('.loader-bar i', loader);
    const t0 = performance.now();
    let loaded = document.readyState === 'complete';
    addEventListener('load', () => (loaded = true));
    const tick = (now) => {
      const el = now - t0;
      const p = Math.min(1, loaded ? el / 1100 : Math.min(0.9, el / 1600));
      num.textContent = String(Math.round(p * 100)).padStart(3, '0');
      bar.style.width = p * 100 + '%';
      if (p < 1 && el < 4000) requestAnimationFrame(tick);
      else { loader.classList.add('done'); start(); }
    };
    requestAnimationFrame(tick);
  } else {
    loader && loader.classList.add('done');
    start();
  }

  // ---------- custom cursor ----------
  const cur = $('.cursor');
  if (cur && matchMedia('(pointer: fine)').matches) {
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
    document.addEventListener('pointerover', (e) => cur.classList.toggle('big', !!e.target.closest('a, button')));
    const loop = () => { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(loop); };
    loop();
  }

  // ---------- cursor glow on glass ----------
  $$('.glass').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // ---------- Работы: лента роликов ----------
  const reels = $('.reels');
  const rl = reels ? $$('.reel', reels) : [];
  const rInfo = reels && $('.reels-info', reels), rTabs = reels ? $$('.reels-tabs i', reels) : [];
  const rCount = reels && $('.reels-count b', reels), rSound = reels && $('.r-sound', reels);
  const rPrev = reels && $('.r-arr.prev', reels), rNext = reels && $('.r-arr.next', reels);
  let rAct = Math.min(2, rl.length - 1), rSoundOn = false, rVisible = false, rSwapT = 0, rModal = false;
  const rEl = (c) => rInfo && $(c, rInfo);
  const fillInfo = () => {
    const d = rl[rAct].dataset;
    rEl('.ri-big').textContent = d.big; rEl('.ri-label').textContent = d.label;
    rEl('.ri-title').textContent = d.title; rEl('.ri-text').textContent = d.text; rEl('.ri-note').textContent = d.note || '';
    const cta = rEl('.ri-cta');
    cta.dataset.mode = d.video ? 'watch' : 'blog';
    rEl('.ri-cta-t').textContent = d.video ? 'Смотреть ролик' : 'Открыть блог в Instagram';
    cta.firstElementChild.dataset.k = d.video ? 'play' : 'link';
  };
  const rPlay = () => {
    rl.forEach((r, i) => {
      const v = $('video', r);
      if (i !== rAct || !rVisible || rModal || !r.dataset.video) { v.pause(); r.classList.remove('playing'); if (i !== rAct) r.classList.remove('paused'); return; }
      if (r.classList.contains('paused')) { v.pause(); return; }
      if (!v.getAttribute('src')) v.src = r.dataset.video;
      v.muted = !rSoundOn;
      const p = v.play();
      if (p && p.then) p.then(() => r.classList.add('playing')).catch(() => {
        v.muted = true; rSoundOn = false; syncSound();
        v.play().then(() => r.classList.add('playing')).catch(() => r.classList.add('paused'));
      });
    });
  };
  const syncSound = () => {
    if (!rSound) return;
    rSound.setAttribute('aria-pressed', String(rSoundOn));
    rSound.setAttribute('aria-label', rSoundOn ? 'Выключить звук' : 'Включить звук');
    rSound.classList.toggle('hide', !rl[rAct].dataset.video);
  };
  const rLayout = (swap) => {
    rl.forEach((r, i) => {
      const o = i - rAct;
      r.dataset.o = Math.abs(o) <= 2 ? String(o) : 'far';
      r.style.setProperty('--o', o);
      r.setAttribute('aria-hidden', o === 0 ? 'false' : 'true');
    });
    rTabs.forEach((t, i) => t.classList.toggle('on', i === rAct));
    if (rCount) rCount.textContent = String(rAct + 1).padStart(2, '0');
    if (rPrev) rPrev.disabled = rAct === 0;
    if (rNext) rNext.disabled = rAct === rl.length - 1;
    syncSound();
    if (swap && rInfo) {
      rInfo.classList.add('swap'); clearTimeout(rSwapT);
      rSwapT = setTimeout(() => { fillInfo(); rInfo.classList.remove('swap'); }, 220);
    } else fillInfo();
    rPlay();
  };
  const rGo = (i) => { i = Math.max(0, Math.min(rl.length - 1, i)); if (i === rAct) return; rAct = i; rLayout(true); };
  if (reels && rl.length) {
    // у каждого ролика: кнопка «играть», полоска прогресса с перемоткой, пауза по нажатию
    const PL = '<svg width="26" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11.3-7.2c.6-.4.6-1.3 0-1.7L8.6 3.9C7.9 3.5 7 4 7 4.8z" fill="currentColor"/></svg>';
    const togglePlay = (r) => {
      const v = $('video', r); if (!r.dataset.video) return;
      if (v.paused) { r.classList.remove('paused'); rPlay(); } else { v.pause(); r.classList.add('paused'); }
    };
    rl.forEach((r, i) => {
      const v = $('video', r);
      if (r.dataset.video) {
        r.insertAdjacentHTML('beforeend', '<span class="r-play" aria-hidden="true">' + PL + '</span><span class="r-prog" role="slider" aria-label="Перемотка" tabindex="-1"><i></i></span>');
        const bar = $('.r-prog', r), fill = $('i', bar);
        v.addEventListener('timeupdate', () => { if (v.duration) fill.style.transform = 'scaleX(' + v.currentTime / v.duration + ')'; });
        v.addEventListener('play', () => r.classList.remove('paused'));
        const seek = (e) => { const b = bar.getBoundingClientRect(); if (v.duration) v.currentTime = Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)) * v.duration; };
        let drag = false;
        bar.addEventListener('pointerdown', (e) => { e.stopPropagation(); drag = true; bar.setPointerCapture(e.pointerId); seek(e); });
        bar.addEventListener('pointermove', (e) => { if (drag) seek(e); });
        bar.addEventListener('pointerup', (e) => { e.stopPropagation(); drag = false; });
        bar.addEventListener('click', (e) => e.stopPropagation());
      }
      r.addEventListener('click', () => { if (i === rAct) togglePlay(r); else rGo(i); });
    });
    rTabs.forEach((t, i) => t.addEventListener('click', () => rGo(i)));
    rPrev.addEventListener('click', () => rGo(rAct - 1));
    rNext.addEventListener('click', () => rGo(rAct + 1));
    // явная кнопка просмотра: ролик открывается в окне плеера (как в первом экране)
    $('.ri-cta', reels).addEventListener('click', () => {
      const r = rl[rAct];
      if (!r.dataset.video) { window.open('https://www.instagram.com/daniyar.217/', '_blank', 'noopener'); return; }
      rModal = true; rPlay();
      openPlayer({ dataset: { videos: r.dataset.video, posters: $('img', r).getAttribute('src') } });
    });
    rSound.addEventListener('click', () => { rSoundOn = !rSoundOn; syncSound(); rPlay(); });
    const stage = $('.reels-stage', reels);
    stage.tabIndex = 0;
    stage.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') rGo(rAct - 1); if (e.key === 'ArrowRight') rGo(rAct + 1); if (e.key === ' ' && e.target === stage) { e.preventDefault(); togglePlay(rl[rAct]); } });
    new IntersectionObserver((en) => { rVisible = en[0].isIntersecting; rPlay(); }, { threshold: 0.35 }).observe(reels);
    rLayout(false);
  }

  // ---------- scroll-linked UI ----------
  const tl = null, bar = null;
  const chapters = tl ? $$('.chapter', tl) : [];
  const links = $$('.vnav .links a[href^="#"]');
  const linkTargets = links.map((a) => $(a.getAttribute('href')));
  const hudEls = $$('[data-hud]');
  const hud = $('.hud-label'), hudNum = $('.hud-num');
  const sb = $('.scrollbar i');
  let hudCur = '';
  const vnav = $('.vnav');
  const onScroll = () => {
    const mid = innerHeight * 0.55;
    if (vnav) vnav.classList.toggle('scrolled', scrollY > 24);
    if (tl) {
      const r = tl.getBoundingClientRect();
      bar.style.height = Math.max(0, Math.min(r.height - 20, mid - r.top)) + 'px';
      chapters.forEach((c) => c.classList.toggle('lit', c.getBoundingClientRect().top + 50 < mid));
    }
    let cur = -1;
    linkTargets.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach((a, i) => a.classList.toggle('active', i === cur));
    let h = hudEls[0];
    hudEls.forEach((el) => { if (el.getBoundingClientRect().top < mid) h = el; });
    if (h && h.dataset.hud !== hudCur) {
      hudCur = h.dataset.hud;
      const [n, label] = hudCur.split('|');
      if (hudNum) { hudNum.textContent = n; hud.textContent = label; }
    }
    const max = document.documentElement.scrollHeight - innerHeight;
    if (sb) sb.style.transform = `translateY(${(scrollY / Math.max(1, max)) * 355}%)`;
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // ---------- плеер роликов из кейсов: видео грузится только по нажатию ----------
  const player = $('.player'), video = player && $('video', player), pnav = player && $('.player-nav', player);
  let list = [];
  const play = (k) => {
    video.src = list[k].src; video.poster = list[k].poster || ''; video.preload = 'auto'; $('.player-box', player).classList.add('loading');
    $$('button', pnav).forEach((b, i) => b.classList.toggle('on', i === k));
    const p = video.play(); if (p && p.catch) p.catch(() => {});
  };
  const openPlayer = (btn) => {
    const posters = (btn.dataset.posters || '').split('|');
    list = btn.dataset.videos.split('|').map((v, i) => ({ src: v, poster: posters[i] }));
    pnav.innerHTML = list.length > 1 ? list.map((_, i) => '<button type="button" aria-label="Ролик ' + (i + 1) + '">' + (i + 1) + '</button>').join('') : '';
    $$('button', pnav).forEach((b, i) => b.addEventListener('click', () => play(i)));
    const pl = $('.player-link', player); if (pl) { pl.hidden = !btn.dataset.link; if (btn.dataset.link) pl.href = btn.dataset.link; }
    player.classList.add('open'); document.body.style.overflow = 'hidden';
    play(0); $('.player-close', player).focus();
  };
  const closePlayer = () => { $('.player-box', player).classList.remove('loading'); video.pause(); video.removeAttribute('src'); video.load(); player.classList.remove('open'); document.body.style.overflow = ''; rModal = false; rPlay(); };
  if (player) {
    ['playing', 'canplay', 'error'].forEach((ev) => video.addEventListener(ev, () => $('.player-box', player).classList.remove('loading')));
    video.addEventListener('waiting', () => { if (!video.paused) $('.player-box', player).classList.add('loading'); });
    $$('[data-videos]').forEach((b) => b.addEventListener('click', () => openPlayer(b)));
    $('.player-close', player).addEventListener('click', closePlayer);
    player.addEventListener('click', (e) => { if (e.target === player) closePlayer(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && player.classList.contains('open')) closePlayer(); });
  }

  // ---------- Любые форматы: ролики по нажатию, ничего не играет само ----------
  const wData = $('#works-data');
  if (wData) {
    const D = JSON.parse(wData.textContent), F = D.formats, W = D.works;
    const root = $('.works'), scr = $('.w-scr', root), wv = $('video', scr), poster = $('.w-poster', scr);
    const grid = $('.w-grid', root), chipsEl = $('.w-chips', root), det = $('.w-det', root), rows = $('.w-rows', root);
    const arrs = $$('.w-nav .w-arr', root), fmEl = $('.w-fm', root), pfill = $('.w-prog i', scr);
    let flt = 'all', cur = 0, near = false;
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const safeLink = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && /(^|\.)instagram\.com$/.test(x.hostname) ? x.href : ''; } catch (e) { return ''; } };
    const safeColor = (c) => (/^#[0-9a-f]{3,8}$/i.test(c) ? c : '#cbbcff');
    const list = () => W.filter((w) => flt === 'all' || w.format === flt);
    const tileHtml = (w, k, on) => { const c = safeColor(F[w.format].color); return '<button type="button" class="w-tile' + (on ? ' on' : '') + '" data-k="' + k + '" aria-label="' + esc(w.title) + '" style="--c:' + c + '"><img src="' + esc(w.poster) + '" alt="" loading="lazy" decoding="async" width="540" height="960"><span class="tf"><i style="background:' + c + '"></i>' + esc(F[w.format].one) + '</span><span class="td">' + esc(w.dur) + '</span><span class="tp"></span><span class="tc">' + esc(w.title) + '</span></button>'; };
    const load = (k, go) => {
      const l = list(); if (!l.length) return;
      cur = Math.max(0, Math.min(l.length - 1, k)); const w = l[cur];
      wv.pause(); wv.removeAttribute('src'); wv.load(); scr.classList.remove('playing', 'started', 'loading');
      if (near) { wv.preload = 'metadata'; wv.src = w.video; }
      poster.src = w.poster; pfill.style.transform = 'scaleX(0)';
      fmEl.textContent = F[w.format].one; fmEl.style.setProperty('--c', F[w.format].color);
      det.innerHTML = '<b></b><span></span><em></em><em></em><a class="w-link" target="_blank" rel="noopener noreferrer" hidden></a>';
      const lk = $('.w-link', det), href = w.link ? safeLink(w.link) : ''; if (href) { lk.href = href; lk.textContent = 'Смотреть в Instagram ↗'; lk.hidden = false; } else lk.remove();
      $('b', det).textContent = w.title; $('span', det).textContent = w.task;
      const ems = $$('em', det); ems[0].textContent = F[w.format].one + ' · ' + w.niche; if (w.goal) ems[1].textContent = 'Цель: ' + w.goal.toLowerCase(); else ems[1].remove();
      $$('.w-tile', grid).forEach((t, i) => t.classList.toggle('on', i === cur));
      arrs[0].disabled = cur === 0; arrs[1].disabled = cur === l.length - 1;
      if (go) start();
    };
    const start = () => {
      const w = list()[cur];
      if (!wv.getAttribute('src')) wv.src = w.video;
      wv.muted = false; scr.classList.add('started', 'loading'); wv.preload = 'auto';
      const p = wv.play(); if (p && p.catch) p.catch(() => { wv.muted = true; wv.play().catch(() => {}); });
    };
    wv.addEventListener('playing', () => { scr.classList.add('playing'); scr.classList.remove('loading'); });
    wv.addEventListener('canplay', () => scr.classList.remove('loading'));
    wv.addEventListener('waiting', () => { if (!wv.paused) scr.classList.add('loading'); });
    wv.addEventListener('error', () => scr.classList.remove('loading'));
    wv.addEventListener('pause', () => scr.classList.remove('playing'));
    wv.addEventListener('ended', () => scr.classList.remove('playing'));
    wv.addEventListener('timeupdate', () => { if (wv.duration) pfill.style.transform = 'scaleX(' + wv.currentTime / wv.duration + ')'; });
    $('.w-play', scr).addEventListener('click', () => { if (wv.paused) start(); else wv.pause(); });
    arrs.forEach((b) => b.addEventListener('click', () => load(cur + +b.dataset.d, false)));
    const renderGrid = () => {
      grid.innerHTML = list().map((w, k) => tileHtml(w, k, k === 0)).join('');
      $$('.w-tile', grid).forEach((t) => t.addEventListener('click', () => load(+t.dataset.k, true)));
    };
    const used = Object.keys(F).filter((k) => W.some((w) => w.format === k));
    const renderChips = () => {
      if (used.length < 2) { chipsEl.style.display = 'none'; return; }
      chipsEl.innerHTML = [['all', 'Все', W.length, '']].concat(used.map((k) => [k, F[k].name, W.filter((w) => w.format === k).length, F[k].color]))
        .map((c) => '<button type="button" class="w-ch' + (c[0] === flt ? ' on' : '') + '" data-f="' + esc(c[0]) + '">' + (c[3] ? '<i style="background:' + safeColor(c[3]) + '"></i>' : '') + esc(c[1]) + '<em>' + c[2] + '</em></button>').join('');
      $$('.w-ch', chipsEl).forEach((b) => b.addEventListener('click', () => { flt = b.dataset.f; renderChips(); renderGrid(); load(0, false); }));
    };
    // телефон: одна сплошная галерея в шахматном порядке, тег формата только на обложке;
    // ролик открывается в окне плеера
    rows.innerHTML = '<div class="w-gal">' + W.map((w, i) => tileHtml(w, i, false)).join('') + '</div>';
    $$('.w-tile', rows).forEach((t, i) => t.addEventListener('click', () => openPlayer({ dataset: { videos: W[i].video, posters: W[i].poster, link: W[i].link ? safeLink(W[i].link) : '' } })));
    renderChips(); renderGrid(); load(0, false);
    // подгружаем только начало файла (метаданные), когда блок близко к экрану: ролик стартует быстрее
    new IntersectionObserver((en, ob) => { if (en[0].isIntersecting) { near = true; ob.disconnect(); load(cur, false); } }, { rootMargin: '600px 0px' }).observe(root);
  }

  // ---------- Телефон: меню-бургер ----------
  const bgr = $('#bgr'), mnav = $('#mnav');
  if (bgr && mnav) {
    const setMenu = (on) => {
      mnav.classList.toggle('open', on); bgr.classList.toggle('open', on);
      bgr.setAttribute('aria-expanded', String(on)); bgr.setAttribute('aria-label', on ? 'Закрыть меню' : 'Меню');
      document.body.style.overflow = on ? 'hidden' : '';
      if (on) bgr.classList.remove('hide');
      mnav.hidden = false;
    };
    bgr.addEventListener('click', () => setMenu(!mnav.classList.contains('open')));
    $$('a', mnav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && mnav.classList.contains('open')) { setMenu(false); bgr.focus(); } });
    // прячем кнопку при прокрутке вниз, возвращаем при прокрутке вверх
    let lastY = scrollY;
    addEventListener('scroll', () => {
      const y = scrollY, dy = y - lastY;
      if (mnav.classList.contains('open')) { lastY = y; return; }
      if (y < 80 || dy < -8) bgr.classList.remove('hide');
      else if (dy > 8) bgr.classList.add('hide');
      lastY = y;
    }, { passive: true });
  }

  // ---------- Телефон: липкая кнопка «Обсудить проект» от «Любых форматов» до «Контактов» ----------
  const scta = $('#scta'), secAny = $('#anyformat'), secCon = $('#contacts');
  if (scta && secAny && secCon) {
    const updCta = () => {
      const past = secAny.getBoundingClientRect().top < innerHeight * 0.6;
      const atEnd = secCon.getBoundingClientRect().top < innerHeight * 0.55;
      scta.classList.toggle('show', past && !atEnd);
    };
    addEventListener('scroll', updCta, { passive: true }); addEventListener('resize', updCta); updCta();
  }
})();
