/* Đoạn mã chạy trong story Shorthand (ô Custom HTML):
     <div class="ms-nhung" data-trang="phan-1.html"></div>
     <script src="https://donam26.github.io/megastory-cai-luong/assets/js/nhung-shorthand.js"></script>
   - dựng khung (iframe) chứa trang tương ứng trên GitHub Pages, giãn theo chiều cao trang báo về
   - gửi vị trí khung cho trang biết phần nào đang hiện (hiện dần, video tự chạy, chiều cao màn mở đầu)
   - gắn thanh điều hướng 4 phần ở góc trên bên phải
   - lần chạm/bấm đầu tiên trên trang: báo cho khung để câu hát mở màn được phép phát */
(function () {
  var GOC = 'https://donam26.github.io/megastory-cai-luong/';
  var PHAN = [
    { ten: 'Trang chủ', trang: 'index.html', link: 'https://preview.shorthand.com/mkQPRYPrgJj7mBzD' },
    { ten: 'Phần 1', trang: 'phan-1.html', link: 'https://preview.shorthand.com/DSMIc0G4mvEGLdyX' },
    { ten: 'Phần 2', trang: 'phan-2.html', link: 'https://preview.shorthand.com/OlpoBcu2zadSkdMw' },
    { ten: 'Phần 3', trang: 'phan-3.html', link: 'https://preview.shorthand.com/i2BeFKSnqAKsIJvc' }
  ];

  function thanhDieuHuong(trang) {
    if (document.getElementById('ms-dieu-huong')) return;
    var st = document.createElement('style');
    st.textContent =
      '#ms-dieu-huong{position:fixed;right:clamp(8px,2vw,24px);top:var(--ms-tren,72px);z-index:2147483000;display:flex;gap:2px;padding:5px;border-radius:999px;' +
      'background:rgba(60,6,3,.62);border:1px solid rgba(255,218,106,.26);box-shadow:0 10px 30px rgba(40,0,0,.35);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);' +
      'font-family:"Quicksand","Segoe UI",system-ui,sans-serif;transition:top .25s ease}' +
      '#ms-dieu-huong a{display:block;padding:7px 14px;border-radius:999px;font-weight:700;font-size:13px;line-height:1.2;color:#fff4e2!important;text-decoration:none!important;white-space:nowrap;transition:background .2s}' +
      '#ms-dieu-huong a:hover{background:rgba(255,218,106,.16)}' +
      '#ms-dieu-huong a[aria-current="page"]{background:#ffda6a;color:#5a0a06!important}' +
      '@media (max-width:560px){#ms-dieu-huong{padding:4px;right:6px}#ms-dieu-huong a{padding:6px 8px;font-size:11.5px}}';
    document.head.appendChild(st);
    if (!document.querySelector('link[href*="family=Quicksand"]')) {
      var f = document.createElement('link');
      f.rel = 'stylesheet';
      f.href = 'https://fonts.googleapis.com/css2?family=Quicksand:wght@500;700&display=swap';
      document.head.appendChild(f);
    }
    var nav = document.createElement('nav');
    nav.id = 'ms-dieu-huong';
    nav.setAttribute('aria-label', 'Các phần của megastory');
    PHAN.forEach(function (p) {
      var a = document.createElement('a');
      a.href = p.link; a.target = '_top'; a.textContent = p.ten;
      if (p.trang === trang) a.setAttribute('aria-current', 'page');
      nav.appendChild(a);
    });
    document.body.appendChild(nav);
    // đặt thanh ngay dưới thanh trên cùng của Shorthand (thanh này có thể ẩn khi cuộn)
    var dat = function () {
      var tren = 0;
      var x = Math.max(0, window.innerWidth - 6);
      var els = document.elementsFromPoint ? document.elementsFromPoint(x, 2) : [];
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (el === nav || nav.contains(el) || el === document.body || el === document.documentElement) continue;
        var cs = getComputedStyle(el);
        if (cs.position === 'fixed' || cs.position === 'sticky') {
          var r = el.getBoundingClientRect();
          if (r.top <= 2 && r.bottom > 0 && r.height < 160) { tren = Math.max(tren, r.bottom); }
        }
      }
      nav.style.setProperty('--ms-tren', Math.round(tren + 12) + 'px');
    };
    dat();
    window.addEventListener('scroll', dat, { passive: true });
    window.addEventListener('resize', dat);
    setTimeout(dat, 800);
  }

  function dung(box) {
    if (box.getAttribute('data-xong')) return;
    box.setAttribute('data-xong', '1');
    var trang = box.getAttribute('data-trang') || 'index.html';
    var f = document.createElement('iframe');
    f.src = (box.getAttribute('data-goc') || GOC) + trang + (trang.indexOf('?') < 0 ? '?' : '&') + 'nhung=shorthand';
    f.title = box.getAttribute('data-tieu-de') || 'Cải lương đất Bắc';
    f.setAttribute('allow', 'autoplay; fullscreen');
    f.setAttribute('allowfullscreen', '');
    f.style.cssText = 'display:block;width:100%;height:' + Math.max(600, window.innerHeight) + 'px;border:0;margin:0;background:#96140a';
    box.style.cssText = 'margin:0;padding:0;width:100%';
    box.appendChild(f);

    var top0 = null;
    var gui = function (msg) { try { f.contentWindow.postMessage(msg, '*'); } catch (e) {} };
    var guiVp = function () {
      var r = f.getBoundingClientRect();
      if (top0 === null || window.scrollY < 4) top0 = r.top + window.scrollY;
      gui({ type: 'megastory:vp', top: r.top, h: window.innerHeight, top0: top0 });
    };
    var cho = 0;
    var henVp = function () { if (!cho) cho = requestAnimationFrame(function () { cho = 0; guiVp(); }); };
    window.addEventListener('scroll', henVp, { passive: true });
    window.addEventListener('resize', henVp);
    f.addEventListener('load', function () { guiVp(); gui({ type: 'megastory:ask-height' }); setTimeout(guiVp, 400); });

    window.addEventListener('message', function (e) {
      if (e.source !== f.contentWindow || !e.data || typeof e.data !== 'object') return;
      if (e.data.type === 'megastory:height') {
        var h = Math.ceil(Number(e.data.height) || 0);
        if (h > 200) { f.style.height = h + 'px'; henVp(); }
      } else if (e.data.type === 'megastory:scroll-to') {
        var y = f.getBoundingClientRect().top + window.scrollY + (Number(e.data.y) || 0) - 8;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    });

    var mo = function () { gui({ type: 'megastory:unlock' }); };
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
      window.addEventListener(ev, mo, { once: true, passive: true });
    });

    thanhDieuHuong(trang.split('?')[0]);
  }

  var chay = function () {
    var boxes = document.querySelectorAll('.ms-nhung');
    for (var i = 0; i < boxes.length; i++) dung(boxes[i]);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', chay);
  chay();
})();
