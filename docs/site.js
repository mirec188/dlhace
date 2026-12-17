'use strict';
const one = selector => document.querySelector(selector);
const stops = [...document.querySelectorAll('.route a')];
const strip = one('.route');
const full = one('.full-photo');
const gallery = one('.enlarge');
const dialog = one('#media');
const player = one('video');
const heading = one('#mediaTitle');
const label = one('.caption');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;
const platform = navigator.userAgentData?.platform || navigator.platform;
const mac = /Mac/i.test(platform) && navigator.maxTouchPoints < 2;
const windows = /Win/i.test(platform);
if (mac) {
  one('.downloads').classList.add('mac-first');
  one('.downloads').prepend(one('.apple'));
}
if (mac || windows) {
  const hint = one('.notice');
  hint.textContent = mac ? 'Hra nemá notarizáciu od Apple. macOS ju môže zablokovať.' : 'Windows môže pri prvom spustení upozorniť na chýbajúci podpis.';
  hint.hidden = false;
}

function fitStop(active) {
  if (strip.scrollWidth <= strip.clientWidth) return;
  const item = active.getBoundingClientRect();
  const bounds = strip.getBoundingClientRect();
  if (item.left < bounds.left + 12 || item.right > bounds.right - 12) {
    strip.scrollBy({left: item.left - bounds.left + (item.width - bounds.width) / 2, behavior: reduced.matches ? 'instant' : 'smooth'});
  }
}

function showStop(index) {
  current = (index + stops.length) % stops.length;
  const active = stops[current];
  for (const link of stops) link.removeAttribute('aria-current');
  active.setAttribute('aria-current', 'true');
  fitStop(active);
  gallery.href = active.href;
  const title = active.textContent.trim();
  const n = String(current + 1).padStart(2, '0');
  gallery.setAttribute('aria-label', 'Zväčšiť záber · ' + title);
  const img = gallery.querySelector('img');
  img.alt = active.dataset.alt;
  img.src = active.href;
  one('figcaption').textContent = active.dataset.fact;
  one('.counter b').textContent = n;
  if (dialog.open && !full.hidden) {
    heading.textContent = title;
    full.querySelector('img').src = active.href;
    full.querySelector('img').alt = img.alt;
    label.textContent = n + ' / 0' + stops.length + '   ·   ' + active.dataset.fact;
  }
}
function normalClick(event) {
  return !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey && event.button === 0;
}

one('.slide-controls').hidden = false;
for (const [i, stop] of stops.entries()) {
  stop.addEventListener('click', event => {
    if (!normalClick(event)) return;
    event.preventDefault();
    showStop(i);
  });
}
for (const button of document.querySelectorAll('.prev,.next')) {
  button.addEventListener('click', () => showStop(current + (button.classList.contains('next') ? 1 : -1)));
}
function arrows(event) {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const step = event.key === 'ArrowLeft' ? -1 : event.key === 'ArrowRight' ? 1 : 0;
  if (!step) return;
  event.preventDefault();
  showStop(current + step);
  if (strip.contains(event.target)) stops[current].focus({preventScroll:true});
}
one('.neighborhood').addEventListener('keydown', arrows);
dialog.addEventListener('keydown', event => {
  if (!full.hidden) arrows(event);
});
for (const el of [full, gallery]) {
  let touch = null;
  el.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  el.addEventListener('touchend', event => {
    if (!touch) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy)) {
      if (event.cancelable) event.preventDefault();
      showStop(current + (dx < 0 ? 1 : -1));
    }
    touch = null;
  }, {passive:false});
}
gallery.addEventListener('click', event => {
  if (!normalClick(event) || !dialog.showModal) return;
  event.preventDefault();
  player.hidden = true;
  one('.direct').hidden = true;
  full.hidden = false;
  dialog.showModal();
  showStop(current);
});
one('.trailer').addEventListener('click', event => {
  if (!normalClick(event) || !dialog.showModal) return;
  event.preventDefault();
  full.hidden = true;
  player.hidden = false;
  one('.direct').hidden = false;
  heading.textContent = 'Dlháče · Masaker';
  label.textContent = 'Zostrih z hry 0.16.0 · Obsahuje krv a násilie.';
  dialog.showModal();
  player.src = event.currentTarget.href;
  player.play().catch(() => {
    if (dialog.open && player.error) label.textContent = 'Video sa nepodarilo načítať. Obsahuje krv a násilie.';
  });
});
one('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  if (player.hasAttribute('src')) {
    player.pause();
    player.removeAttribute('src');
    player.load();
  }
});
function platformInfo() {
  const section = location.hash;
  const id = section === '#macos' || section === '#windows' ? section : mac ? '#macos' : '#windows';
  if (section === '#instalacia' || section === id) one(id).open = true;
}
addEventListener('hashchange', platformInfo);
platformInfo();
