// Ánh đèn theo con trỏ cho toàn website (góp ý lần 2, mục 3: "con trỏ chuột phát sáng cho toàn website").
// Một quầng sáng ấm đi theo chuột, như đèn rọi sân khấu. Chỉ bật ở máy có chuột (hover + pointer fine),
// tắt khi người xem chọn giảm chuyển động. Mỗi trang và mỗi khối nhúng (quạt, dòng thời gian, nhạc cụ,
// infographic) tự gắn quầng của mình: chuột đi vào khối nhúng thì quầng của trang ngoài tắt, quầng trong khối bật.
// Trong Shorthand trang nằm trong khung cao bằng cả trang, nên "fixed" ở đây bám theo toạ độ của cả trang: vẫn đúng.
(() => {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const root = document.documentElement;
  root.classList.add('co-den-chuot');

  const css = document.createElement('style');
  css.textContent =
    '.den-chuot{position:fixed;left:0;top:0;width:640px;height:640px;margin:-320px 0 0 -320px;z-index:70;' +
    'pointer-events:none;border-radius:50%;opacity:0;transition:opacity .35s ease;will-change:transform;' +
    'mix-blend-mode:screen;background:radial-gradient(circle closest-side,rgba(255,214,140,.24),rgba(255,176,86,.09) 45%,rgba(255,150,60,0) 100%)}' +
    '.den-chuot.bat{opacity:1}' +
    // khối song lang đã có đèn riêng đứng yên ở giữa: khi có đèn chuột toàn trang thì bỏ đèn riêng cho khỏi hai quầng
    'html.co-den-chuot .den-roi::before{display:none}';
  document.head.appendChild(css);

  const den = document.createElement('div');
  den.className = 'den-chuot';
  den.setAttribute('aria-hidden', 'true');
  const gan = () => document.body.appendChild(den);
  if (document.body) gan(); else document.addEventListener('DOMContentLoaded', gan);

  let x = 0, y = 0, cho = false;
  const ve = () => { den.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'; cho = false; };
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    x = e.clientX; y = e.clientY;
    den.classList.add('bat');
    if (!cho) { cho = true; requestAnimationFrame(ve); }
  }, { passive: true });
  // chuột rời trang (ra ngoài cửa sổ hoặc đi vào một khối nhúng): tắt quầng ở đây
  document.addEventListener('pointerout', (e) => { if (!e.relatedTarget) den.classList.remove('bat'); });
  window.addEventListener('blur', () => den.classList.remove('bat'));
})();
