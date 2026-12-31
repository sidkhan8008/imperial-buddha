(() => {
const root = document.getElementById('root');
const calm = window.matchMedia('(prefers-reduced-motion: reduce)');

// Scroll animation
const paint = () => {
  const all = (s) => Array.from(root.querySelectorAll(s));
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const H = window.innerHeight;
  // Reduced motion, or a page that needs no scrolling: show the finished look
  const still = calm.matches || root.offsetHeight <= H + 120;

  // Hero photo grows to the full width of the screen
  all('[data-grow]').forEach((el) => {
    const p = still ? 1 : clamp((H * 0.75 - el.getBoundingClientRect().top) / (H * 0.6));
    el.style.transform = 'scale(' + (0.86 + 0.14 * p) + ')';
    el.style.borderRadius = 36 * (1 - p) + 'px';
  });

  // Service panels pin, then the next one slides over
  const stack = all('[data-stack]');
  stack.forEach((el, i) => {
    const top = Math.min(76, H - el.offsetHeight - 12);
    el.style.top = top + 'px';
    const box = el.getBoundingClientRect();
    const next = stack[i + 1];
    const gone = still || !next ? 0 : clamp((top + el.offsetHeight - next.getBoundingClientRect().top) / el.offsetHeight);
    el.querySelector('[data-card]').style.transform = 'scale(' + (1 - 0.07 * gone) + ')';
    const come = still ? 1 : clamp((H - box.top) / (H - top));
    const pic = el.querySelector('[data-zoom]');
    if (pic) pic.style.transform = 'scale(' + (1.18 - 0.18 * come) + ')';
  });

  // List rows light up as they arrive
  all('[data-row]').forEach((el) => {
    const p = still ? 1 : clamp((H * 0.97 - el.getBoundingClientRect().top) / (H * 0.18));
    el.style.opacity = 0.2 + 0.8 * p;
  });

  // Closing line lights up word by word
  const line = root.querySelector('[data-words]');
  if (!line) return;
  const words = all('[data-word]');
  const r = line.getBoundingClientRect();
  const read = still ? 1 : clamp((H * 0.85 - r.top) / (H * 0.35 + r.height));
  words.forEach((w, i) => { w.style.opacity = 0.2 + 0.8 * clamp(read * words.length - i); });
};
let frame = 0;
const queue = () => {
  if (frame) return;
  frame = requestAnimationFrame(() => { frame = 0; paint(); });
};
document.addEventListener('scroll', queue, { passive: true });
window.addEventListener('resize', queue);
calm.addEventListener('change', queue);
queue();

// Menu
const menu = document.getElementById('menu');
const button = document.querySelector('[aria-controls="menu"]');
const setMenu = (open) => {
  menu.hidden = !open;
  button.setAttribute('aria-expanded', String(open));
  button.textContent = open ? 'Close' : 'Menu';
};
button.addEventListener('click', () => setMenu(menu.hidden));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !menu.hidden) { setMenu(false); button.focus(); }
});
window.addEventListener('pageshow', () => setMenu(false));

// Contact form: opens the visitor's email app with the message filled in
const form = document.getElementById('contact-form');
if (form) form.addEventListener('submit', (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const body = ['Name: ' + d.get('name'), 'Email: ' + d.get('email'), 'Phone: ' + d.get('phone'), 'Organisation: ' + d.get('org'), '', d.get('message')].join('\r\n');
  document.getElementById('sent').hidden = false;
  window.location.href = 'mailto:jr@corushealth.co.uk?subject=' + encodeURIComponent('Website enquiry: ' + d.get('topic')) + '&body=' + encodeURIComponent(body);
});
})();
