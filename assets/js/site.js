// Hành vi chung cho các trang megastory.
(() => {
  // 1) Hiện dần khi cuộn tới (chỉ ẩn sẵn khi JS chạy được)
  document.documentElement.classList.add('js');
  const els = document.querySelectorAll('.reveal, .reveal-anh');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    els.forEach((el) => io.observe(el));
  } else {
    els.forEach((el) => el.classList.add('is-visible'));
  }

  // 2) Ảnh chưa có file → khung chờ ảnh ghi tên file trong sheet.
  //    Trong khối .an-neu-thieu thì ẩn hẳn ảnh thiếu và dàn lại theo số ảnh còn lại (data-so).
  const demLai = (box) => {
    if (!box) return;
    const con = box.querySelectorAll('figure.anh:not(.cho-anh)').length;
    box.dataset.so = String(con);
    if (con === 0) box.hidden = true;
  };
  document.querySelectorAll('figure.anh img').forEach((img) => {
    const mark = () => {
      const fig = img.closest('figure');
      fig.classList.add('cho-anh');
      demLai(fig.closest('.an-neu-thieu'));
    };
    if (img.complete && img.naturalWidth === 0) mark();
    img.addEventListener('error', mark);
  });
  document.querySelectorAll('.an-neu-thieu').forEach(demLai);

  // 2b) Video trong khung: tự chạy không tiếng khi cuộn tới, dừng khi khuất; nút "Bật tiếng"
  document.querySelectorAll('.video-the video').forEach((v) => {
    const nut = v.parentElement.querySelector('.bat-tieng');
    if (nut) {
      nut.addEventListener('click', () => {
        v.muted = false; v.controls = true; v.currentTime = v.dataset.tuDau ? 0 : v.currentTime;
        v.play().catch(() => {});
        nut.hidden = true;
      });
    }
    if (!('IntersectionObserver' in window) || v.dataset.tuChay === undefined) return;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { if (v.muted) v.play().catch(() => {}); }
      else v.pause();
    }, { threshold: 0.4 }).observe(v);
  });

  // 2c) Ánh đèn theo con trỏ (.den-roi). Máy cảm ứng: đèn tự lướt chậm khi khối hiện trên màn hình.
  const calm0 = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('.den-roi').forEach((el) => {
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--x', (e.clientX - r.left) + 'px');
        el.style.setProperty('--y', (e.clientY - r.top) + 'px');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--x', '50%'); el.style.setProperty('--y', '45%'); });
    } else if (!calm0 && 'IntersectionObserver' in window) {
      let raf = 0; let t0 = 0;
      const chay = (t) => {
        if (!t0) t0 = t;
        const s = (t - t0) / 1000;
        el.style.setProperty('--x', (50 + 34 * Math.sin(s * 0.45)) + '%');
        el.style.setProperty('--y', (45 + 18 * Math.sin(s * 0.7)) + '%');
        raf = requestAnimationFrame(chay);
      };
      new IntersectionObserver(([e]) => {
        cancelAnimationFrame(raf);
        if (e.isIntersecting) raf = requestAnimationFrame(chay);
      }).observe(el);
    }
  });

  // 3) Tin nhắn từ các khối nhúng
  const frames = Array.from(document.querySelectorAll('iframe.embed'));
  window.addEventListener('message', (e) => {
    const frame = frames.find((f) => f.contentWindow === e.source);
    if (!frame || !e.data || typeof e.data !== 'object') return;
    if (e.data.type === 'megastory:height' && frame.classList.contains('embed-auto')) {
      const h = Math.ceil(Number(e.data.height) || 0);
      if (h > 80) frame.style.height = h + 'px';
    }
    if (e.data.type === 'megastory:scroll-next') {
      const next = document.querySelector(frame.dataset.next || '#sau-hero');
      if (next) {
        const top = next.getBoundingClientRect().top + window.scrollY - (parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h'), 10) || 0);
        window.scrollTo({ top, behavior: 'smooth' });
      }
    }
  });

  // 3b) Hỏi lại chiều cao các khối nhúng: khối có thể đã báo trước khi đoạn script này chạy
  frames.forEach((f) => {
    const hoi = () => { try { f.contentWindow.postMessage({ type: 'megastory:ask-height' }, '*'); } catch (e) {} };
    f.addEventListener('load', hoi);
    hoi();
  });

  // 4) Trang chủ: chuyển tham số ?mode=auto sang khối rèm, ?xem-thu hiện bảng chọn bản
  const hero = document.querySelector('iframe[data-hero]');
  if (hero) {
    const params = new URLSearchParams(location.search);
    const base = hero.getAttribute('src').split('?')[0];
    const setMode = (mode) => { hero.src = base + (mode === 'auto' ? '?mode=auto' : ''); };
    if (params.get('mode') === 'auto') setMode('auto');
    const sw = document.querySelector('.xem-thu');
    if (sw && params.has('xem-thu')) {
      sw.hidden = false;
      const btns = sw.querySelectorAll('button');
      const mark = (m) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m)));
      mark(params.get('mode') === 'auto' ? 'auto' : 'click');
      btns.forEach((b) => b.addEventListener('click', () => { mark(b.dataset.mode); setMode(b.dataset.mode); window.scrollTo({ top: 0 }); }));
    }
  }

  // 5) Phần 1: cây đàn tiêu đề nghiêng theo chuột (hiệu ứng 3D)
  const tilt = document.querySelector('[data-tilt]');
  const fine = window.matchMedia('(pointer: fine)').matches;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (tilt && fine && !calm) {
    const area = tilt.closest('section') || document.body;
    let raf = 0;
    area.addEventListener('pointermove', (e) => {
      const r = area.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        tilt.style.setProperty('--ry', (x * 18).toFixed(2) + 'deg');
        tilt.style.setProperty('--rx', (-y * 12).toFixed(2) + 'deg');
      });
    });
    area.addEventListener('pointerleave', () => {
      tilt.style.setProperty('--ry', '0deg');
      tilt.style.setProperty('--rx', '0deg');
    });
  }
})();
