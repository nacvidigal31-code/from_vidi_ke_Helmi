/* =========================================================
   Happy Birthday, Helmi — interactions (vanilla JS)
   ========================================================= */
(function () {
  'use strict';

  const $ = (s, el = document) => el.querySelector(s);
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = () => reduceMQ.matches;

  /* ---------- Key dates ---------- */
  const BIRTH = new Date(2002, 11, 20);          // 20 December 2002
  const TOGETHER = new Date(2026, 9, 13);        // 13 October 2026

  /* ---------- Nav: scrolled state, mobile menu, active link ---------- */
  const nav = $('#nav'), menu = $('#menu'), menuBtn = $('#menuBtn');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  menuBtn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
  menu.addEventListener('click', e => {
    if (e.target.closest('a')) { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });

  const links = [...document.querySelectorAll('.nav a.link')];
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) links.forEach(a => a.classList.toggle('active', a.hash === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach(s => secObs.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revObs.unobserve(en.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revObs.observe(el));

  /* ---------- Countdown + love stats ---------- */
  function nextBirthday(now) {
    let d = new Date(now.getFullYear(), 11, 20);
    // Birthday counts as "today" for the whole day
    const endOfDay = new Date(now.getFullYear(), 11, 21);
    if (now >= endOfDay) d = new Date(now.getFullYear() + 1, 11, 20);
    return d;
  }
  function ageOn(date) {
    let a = date.getFullYear() - BIRTH.getFullYear();
    if (date.getMonth() < 11 || (date.getMonth() === 11 && date.getDate() < 20)) a--;
    return a;
  }
  const pad = n => String(n).padStart(2, '0');
  function tick() {
    const now = new Date();
    const bd = nextBirthday(now);
    const diff = bd - now;
    const label = $('#countLabel');
    if (diff <= 0) {
      label.textContent = `It's your day! Happy ${ageOn(now)}th birthday, Helmi`;
      ['d', 'h', 'm', 's'].forEach(k => $('#cd-' + k).textContent = '00');
    } else {
      label.textContent = `Counting down to your ${ageOn(bd)}th birthday`;
      $('#cd-d').textContent = Math.floor(diff / 864e5);
      $('#cd-h').textContent = pad(Math.floor(diff / 36e5) % 24);
      $('#cd-m').textContent = pad(Math.floor(diff / 6e4) % 60);
      $('#cd-s').textContent = pad(Math.floor(diff / 1e3) % 60);
    }
    const together = Math.max(0, now - TOGETHER);
    $('#st-days').textContent = Math.floor(together / 864e5).toLocaleString('en');
    $('#st-hours').textContent = Math.floor(together / 36e5).toLocaleString('en');
    // Age shown: the age she turns on her coming (or current) birthday
    $('#st-age').textContent = diff <= 0 ? ageOn(now) : ageOn(bd);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- Gallery ---------- */
  // [file, width, height] of the thumbnails, in display order
  const PHOTOS = [
    ['01',560,315],['13',315,560],['10',560,315],['24',315,560],['06',560,315],['03',315,560],
    ['15',315,560],['11',560,315],['12',315,560],['19',315,560],['14',315,560],['05',560,315],
    ['08',315,560],['18',252,560],['02',315,560],['17',315,560],['07',315,560],['23',252,560],
    ['09',315,560],['04',315,560],['16',315,560],['20',252,560],['21',252,560],['22',560,523],['25',560,315]
  ];
  const FIRST = 12;
  const gallery = $('#gallery'), moreBtn = $('#moreBtn');
  PHOTOS.forEach(([n, w, h], i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'g-item reveal';
    b.setAttribute('aria-label', `Open memory ${i + 1} of ${PHOTOS.length}`);
    if (i >= FIRST) b.hidden = true;
    const img = new Image(w, h);
    img.src = `images/thumbs/helmi-${n}.jpg`;
    img.alt = `Helmi, memory ${i + 1}`;
    img.loading = 'lazy'; img.decoding = 'async';
    b.appendChild(img);
    b.addEventListener('click', () => openLb(i));
    gallery.appendChild(b);
    revObs.observe(b);
  });
  moreBtn.addEventListener('click', () => {
    gallery.querySelectorAll('.g-item[hidden]').forEach(el => { el.hidden = false; });
    moreBtn.parentElement.remove();
  });

  /* ---------- Lightbox (keyboard + swipe) ---------- */
  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let cur = 0, lastFocus = null;
  function showLb(i) {
    cur = (i + PHOTOS.length) % PHOTOS.length;
    lbImg.src = `images/helmi-${PHOTOS[cur][0]}.jpg`;
    lbImg.alt = `Helmi, memory ${cur + 1}`;
    lbCap.textContent = `Memory ${cur + 1} of ${PHOTOS.length}`;
    // preload neighbours
    [cur + 1, cur - 1].forEach(j => { const k = (j + PHOTOS.length) % PHOTOS.length; new Image().src = `images/helmi-${PHOTOS[k][0]}.jpg`; });
  }
  function openLb(i) { lastFocus = document.activeElement; showLb(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; $('#lbClose').focus(); }
  function closeLb() { lb.classList.remove('open'); document.body.style.overflow = ''; lastFocus && lastFocus.focus(); }
  $('#lbClose').addEventListener('click', closeLb);
  $('#lbPrev').addEventListener('click', () => showLb(cur - 1));
  $('#lbNext').addEventListener('click', () => showLb(cur + 1));
  lb.addEventListener('click', e => { if (e.target === lb || e.target.tagName === 'FIGURE') closeLb(); });
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 50) showLb(cur + (dx < 0 ? 1 : -1));
  });

  /* ---------- Letter envelope ---------- */
  const env = $('#envelope'), letter = $('#letterText');
  env.addEventListener('click', () => {
    if (env.classList.contains('open')) return;
    env.classList.add('open'); env.setAttribute('aria-expanded', 'true');
    $('#envHint').textContent = 'With all my love';
    setTimeout(() => {
      letter.classList.add('show');
      burst(innerWidth / 2, innerHeight * 0.6, 18);
      letter.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
    }, reduced() ? 0 : 1300);
  });

  /* ---------- Surprise modal + candles ---------- */
  const modal = $('#modal'), gift = $('#gift');
  const CANDLES = 5;
  const candleWrap = $('#candles');
  let litCount = CANDLES;
  for (let i = 0; i < CANDLES; i++) {
    const c = document.createElement('button');
    c.type = 'button'; c.className = 'candle'; c.setAttribute('aria-label', `Blow out candle ${i + 1}`);
    c.addEventListener('click', () => {
      if (c.classList.contains('out')) return;
      c.classList.add('out'); c.setAttribute('aria-label', 'Candle blown out');
      if (--litCount === 0) {
        $('#cakeHint').style.display = 'none';
        $('#wishMade').classList.add('show');
        burst(innerWidth / 2, innerHeight / 2, 40);
      }
    });
    candleWrap.appendChild(c);
  }
  let modalFocus = null;
  function openSurprise() {
    modalFocus = document.activeElement;
    gift.classList.add('opened');
    setTimeout(() => {
      modal.classList.add('open'); document.body.style.overflow = 'hidden';
      $('#modalClose').focus();
      burst(innerWidth / 2, innerHeight / 2, 36);
      startMusic();
    }, reduced() ? 0 : 650);
  }
  function closeSurprise() { modal.classList.remove('open'); document.body.style.overflow = ''; modalFocus && modalFocus.focus(); }
  gift.addEventListener('click', openSurprise);
  $('#giftBtn').addEventListener('click', openSurprise);
  $('#modalClose').addEventListener('click', closeSurprise);
  modal.addEventListener('click', e => { if (e.target === modal) closeSurprise(); });

  document.addEventListener('keydown', e => {
    if (lb.classList.contains('open')) {
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') showLb(cur + 1);
      if (e.key === 'ArrowLeft') showLb(cur - 1);
    } else if (modal.classList.contains('open') && e.key === 'Escape') closeSurprise();
  });

  /* ---------- Floating hearts (canvas) ---------- */
  const cv = $('#hearts'), cx = cv.getContext('2d');
  let W = 0, H = 0, dpr = 1, parts = [], raf = null;
  const COLORS = ['#ba5e6f', '#db959f', '#efb8c1', '#883b4c', '#f3a7b5'];
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', resize); resize();
  function heartPath(x, y, s) {
    cx.beginPath();
    cx.moveTo(x, y + s * 0.3);
    cx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
    cx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
    cx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
    cx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
    cx.fill();
  }
  function ambient() {
    return { x: Math.random() * W, y: H + 20, s: 8 + Math.random() * 14, vy: -(0.25 + Math.random() * 0.5),
      vx: 0, sw: Math.random() * 6.28, a: 0.18 + Math.random() * 0.3, c: COLORS[(Math.random() * COLORS.length) | 0], life: Infinity };
  }
  function burst(x, y, n) {
    if (reduced()) return;
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 5;
      parts.push({ x, y, s: 10 + Math.random() * 16, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 2, sw: 0,
        a: 0.9, c: COLORS[(Math.random() * COLORS.length) | 0], life: 90 + Math.random() * 40, g: 0.06 });
    }
    if (!raf) loop();
  }
  window.__burst = burst;
  let spawn = 0;
  function loop() {
    cx.clearRect(0, 0, W, H);
    if (!document.hidden && ++spawn % 38 === 0 && parts.filter(p => p.life === Infinity).length < 22) parts.push(ambient());
    parts.forEach(p => {
      p.sw += 0.02;
      p.x += p.vx + (p.life === Infinity ? Math.sin(p.sw) * 0.35 : 0);
      p.y += p.vy;
      if (p.g) { p.vy += p.g; p.vx *= 0.985; p.life--; p.a = Math.max(0, Math.min(0.9, p.life / 60)); }
      cx.globalAlpha = p.a; cx.fillStyle = p.c; heartPath(p.x, p.y, p.s);
    });
    cx.globalAlpha = 1;
    parts = parts.filter(p => p.life > 0 && p.y > -40 && p.y < H + 60);
    raf = requestAnimationFrame(loop);
  }
  function startHearts() { if (!reduced() && !raf) loop(); }
  function stopHearts() { cancelAnimationFrame(raf); raf = null; parts = []; cx.clearRect(0, 0, W, H); }
  reduceMQ.addEventListener('change', () => reduced() ? stopHearts() : startHearts());
  startHearts();

  /* ---------- Music: audio file if present, otherwise a soft music box ---------- */
  const bgm = $('#bgm'), mBtn = $('#music'), mIcon = $('#musicIcon use'), mTxt = $('#musicTxt');
  let playing = false, useSynth = false, ac = null, master = null, synthTimer = null;
  bgm.volume = 0.6;
  bgm.addEventListener('error', () => { useSynth = true; });

  // "Happy Birthday" as a gentle, slow music box
  const NOTES = { G3:196, C4:261.63, D4:293.66, E4:329.63, F4:349.23, G4:392, A4:440, Bb4:466.16, C5:523.25 };
  const SONG = [['C4',.75],['C4',.25],['D4',1],['C4',1],['F4',1],['E4',2],
    ['C4',.75],['C4',.25],['D4',1],['C4',1],['G4',1],['F4',2],
    ['C4',.75],['C4',.25],['C5',1],['A4',1],['F4',1],['E4',1],['D4',2],
    ['Bb4',.75],['Bb4',.25],['A4',1],['F4',1],['G4',1],['F4',3]];
  const BEAT = 0.62;
  function bell(freq, t, dur) {
    [1, 2, 3].forEach((h, k) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = freq * h;
      const peak = [0.22, 0.06, 0.025][k];
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, 0.6) * 1.6);
      o.connect(g).connect(master); o.start(t); o.stop(t + Math.max(dur, 0.6) * 1.7);
    });
  }
  function playSong() {
    let t = ac.currentTime + 0.15;
    SONG.forEach(([n, d]) => { bell(NOTES[n], t, d * BEAT); t += d * BEAT; });
    const total = (t - ac.currentTime + 1.6) * 1000;
    synthTimer = setTimeout(() => { if (playing && useSynth) playSong(); }, total);
  }
  function synthStart() {
    if (!ac) {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination);
    }
    ac.resume(); playSong();
  }
  function setUI() {
    mBtn.classList.toggle('playing', playing);
    mBtn.setAttribute('aria-pressed', String(playing));
    mIcon.setAttribute('href', playing ? '#i-pause' : '#i-play');
    mTxt.textContent = playing ? 'Pause music' : 'Play music';
  }
  async function startMusic() {
    if (playing) return;
    playing = true; setUI();
    if (!useSynth) {
      try { await bgm.play(); return; } catch (e) { useSynth = true; }
    }
    if (ac) { ac.close(); ac = null; }
    synthStart();
  }
  function stopMusic() {
    playing = false; setUI();
    if (useSynth) { clearTimeout(synthTimer); if (ac) { ac.close(); ac = null; } } else bgm.pause();
  }
  mBtn.addEventListener('click', () => (playing ? stopMusic() : startMusic()));

  /* ---------- Heart intro card (shows first on every visit) ---------- */
  const intro = $('#intro'), introOk = $('#introOk');
  introOk.focus();
  introOk.addEventListener('click', () => {
    intro.classList.add('hide');
    document.body.classList.remove('intro-open');
    burst(innerWidth / 2, innerHeight / 2, 40);
    startMusic();
    setTimeout(() => intro.remove(), 800);
  });
})();
