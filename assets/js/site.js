// Hành vi chung cho các trang megastory.
// Trang chạy độc lập (GitHub Pages) hoặc nằm trong khung của Shorthand (html.nhung).
// Khi nằm trong Shorthand, khung không tự cuộn: Shorthand gửi vị trí khung (megastory:vp) để trang
// biết phần nào đang hiện, và trang báo chiều cao của mình (megastory:height) để Shorthand giãn khung.
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const nhung = root.classList.contains('nhung');
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Link 4 story Shorthand (bản xem trước). Khi trang nằm trong Shorthand, các nút sang phần khác mở story đó.
  const SHORTHAND = {
    'index.html': 'https://preview.shorthand.com/mkQPRYPrgJj7mBzD',
    'phan-1.html': 'https://preview.shorthand.com/DSMIc0G4mvEGLdyX',
    'phan-2.html': 'https://preview.shorthand.com/OlpoBcu2zadSkdMw',
    'phan-3.html': 'https://preview.shorthand.com/i2BeFKSnqAKsIJvc',
  };

  // ---------- 0) Khung nhìn: --vh theo khung nhìn thật ----------
  let vp = null; // { top, h } khi nằm trong Shorthand
  const datVh = (h, tren) => {
    root.style.setProperty('--vh', (h / 100) + 'px');
    if (tren !== undefined) root.style.setProperty('--tren', Math.max(0, tren) + 'px');
  };
  // Trong Shorthand: chốt --vh bằng px ngay từ đầu (khung lúc này cao đúng một màn hình), sau đó chỉ đổi khi
  // Shorthand gửi megastory:vp. Nếu để 1vh mặc định thì màn mở đầu cao theo khung, khung lại giãn theo trang:
  // mạng chậm là trang phình ra và thừa một mảng đỏ dài dưới chân trang (góp ý 13/12).
  datVh(nhung ? Math.min(window.innerHeight, (window.screen && window.screen.height) || 900) : window.innerHeight);
  if (!nhung) window.addEventListener('resize', () => datVh(window.innerHeight));

  // ---------- 1) Hiện dần khi cuộn tới ----------
  const choHien = new Set(document.querySelectorAll('.reveal, .reveal-anh'));
  const hien = (el) => { el.classList.add('is-visible'); choHien.delete(el); };
  // Phần tử có đang nằm trong khung nhìn (của trang, hoặc của Shorthand khi nằm trong khung)
  const trongKhung = (el, ti = 0.12) => {
    const r = el.getBoundingClientRect();
    const top = nhung ? (vp ? vp.top + r.top : NaN) : r.top;
    const h = nhung ? (vp ? vp.h : 0) : window.innerHeight;
    if (Number.isNaN(top)) return false;
    const thay = Math.min(top + r.height, h) - Math.max(top, 0);
    return thay > Math.min(r.height, h) * ti;
  };
  const xetHien = () => { choHien.forEach((el) => { if (trongKhung(el, 0.12)) hien(el); }); };
  if (nhung) {
    // chưa nhận được vị trí từ Shorthand sau 2,5 giây (khung lạ, bị chặn tin nhắn…) → hiện hết
    setTimeout(() => { if (!vp) choHien.forEach(hien); }, 2500);
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { hien(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    choHien.forEach((el) => io.observe(el));
  } else {
    choHien.forEach(hien);
  }

  // ---------- 2) Ảnh thiếu file: ẩn và dàn lại theo số ảnh còn (data-so) ----------
  const demLai = (box) => {
    if (!box) return;
    const con = box.querySelectorAll('figure.anh:not(.cho-anh)').length;
    box.dataset.so = String(con);
    if (con === 0) box.hidden = true;
  };
  document.querySelectorAll('figure.anh img').forEach((img) => {
    const mark = () => { const fig = img.closest('figure'); fig.classList.add('cho-anh'); demLai(fig.closest('.an-neu-thieu')); };
    if (img.complete && img.naturalWidth === 0) mark();
    img.addEventListener('error', mark);
  });
  document.querySelectorAll('.an-neu-thieu').forEach(demLai);

  // ---------- 3) Video trong khung: tự chạy không tiếng khi hiện, dừng khi khuất; nút "Bật tiếng" ----------
  const videos = [];
  document.querySelectorAll('.video-the video').forEach((v) => {
    const nut = v.parentElement.querySelector('.bat-tieng');
    if (nut) {
      nut.addEventListener('click', () => {
        v.muted = false; v.controls = true;
        if (v.dataset.tuDau !== undefined) v.currentTime = 0;
        v.play().catch(() => {});
        nut.hidden = true;
      });
    }
    if (v.dataset.tuChay === undefined) return;
    videos.push(v);
    if (!nhung && 'IntersectionObserver' in window) {
      new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { if (v.muted) v.play().catch(() => {}); } else v.pause();
      }, { threshold: 0.4 }).observe(v);
    }
  });
  const xetVideo = () => videos.forEach((v) => {
    if (trongKhung(v, 0.4)) { if (v.muted && v.paused) v.play().catch(() => {}); }
    else if (!v.paused) v.pause();
  });

  // ---------- 4) Ánh đèn theo con trỏ (.den-roi); máy cảm ứng: đèn tự lướt chậm ----------
  document.querySelectorAll('.den-roi').forEach((el) => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--x', (e.clientX - r.left) + 'px');
        el.style.setProperty('--y', (e.clientY - r.top) + 'px');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--x', '50%'); el.style.setProperty('--y', '45%'); });
    } else if (!calm) {
      let t0 = 0;
      const chay = (t) => {
        if (!t0) t0 = t;
        const s = (t - t0) / 1000;
        el.style.setProperty('--x', (50 + 34 * Math.sin(s * 0.45)) + '%');
        el.style.setProperty('--y', (45 + 18 * Math.sin(s * 0.7)) + '%');
        requestAnimationFrame(chay);
      };
      requestAnimationFrame(chay);
    }
  });

  // ---------- 5) Khối nhúng con (rèm, quạt, timeline, nhạc cụ, infographic) ----------
  const frames = Array.from(document.querySelectorAll('iframe.embed'));
  const hero = document.querySelector('iframe[data-hero]');
  const cuonToi = (el) => {
    const r = el.getBoundingClientRect();
    if (nhung) window.parent.postMessage({ type: 'megastory:scroll-to', y: r.top }, '*');
    else window.scrollTo({ top: r.top + window.scrollY, behavior: calm ? 'auto' : 'smooth' });
  };
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || typeof d !== 'object') return;
    // từ Shorthand (khung cha)
    if (nhung && e.source === window.parent) {
      if (d.type === 'megastory:vp') {
        vp = { top: Number(d.top) || 0, h: Number(d.h) || window.innerHeight };
        datVh(vp.h, d.top0);
        xetHien(); xetVideo();
      } else if (d.type === 'megastory:ask-height') {
        caoCu = 0; baoCao();
      } else if (d.type === 'megastory:unlock' && hero) {
        hero.contentWindow.postMessage({ type: 'megastory:unlock' }, '*');
      }
      return;
    }
    // từ khối nhúng con
    const frame = frames.find((f) => f.contentWindow === e.source);
    if (!frame) return;
    if (d.type === 'megastory:height' && frame.classList.contains('embed-auto')) {
      const h = Math.ceil(Number(d.height) || 0);
      if (h > 80) frame.style.height = h + 'px';
    }
    if (d.type === 'megastory:scroll-next') {
      const next = document.querySelector(frame.dataset.next || '#sau-hero');
      if (next) cuonToi(next);
    }
  });
  frames.forEach((f) => {
    const hoi = () => { try { f.contentWindow.postMessage({ type: 'megastory:ask-height' }, '*'); } catch (err) {} };
    f.addEventListener('load', hoi);
    hoi();
  });
  // bấm vào bất kỳ đâu trên trang (khi chạy độc lập): câu hát đang bị trình duyệt chặn thì phát
  if (hero) {
    const mo = () => hero.contentWindow && hero.contentWindow.postMessage({ type: 'megastory:unlock' }, '*');
    ['pointerup', 'keydown', 'touchend'].forEach((ev) => window.addEventListener(ev, mo, { passive: true }));
  }

  // ---------- 6) Trong Shorthand: báo chiều cao trang, đổi link sang story Shorthand ----------
  let caoCu = 0;
  const baoCao = () => {
    if (!nhung) return;
    // đo thân trang (co lại được), không dùng scrollHeight (không bao giờ nhỏ hơn khung đang có)
    const h = Math.ceil(document.body.getBoundingClientRect().height);
    if (Math.abs(h - caoCu) < 2) return;
    caoCu = h;
    window.parent.postMessage({ type: 'megastory:height', height: h }, '*');
  };
  if (nhung) {
    if ('ResizeObserver' in window) new ResizeObserver(baoCao).observe(document.body);
    window.addEventListener('load', baoCao);
    baoCao();
    document.querySelectorAll('a[href]').forEach((a) => {
      const ten = a.getAttribute('href').split('#')[0].split('?')[0] || 'index.html';
      if (SHORTHAND[ten]) { a.href = SHORTHAND[ten]; a.target = '_top'; }
    });
  }
})();
