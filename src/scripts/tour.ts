// src/scripts/tour.ts
import '../styles/tour.css';

type Step = { sel: string; title: string; text: string };

const KEY = 'tedy-tour-done';
const GATE_KEY = 'tedy-tour-gate';

const TRAIL: Step[] = [
  { sel: '.slide.is-active .stop-actions [data-open]', title: 'Read this chapter', text: "Tap here to read this part of Tedy's life and see all the photos." },
  { sel: '.slide.is-active .stop-photo', title: 'The photo opens it too', text: 'You can also tap the photo to open the same chapter.' },
  { sel: '.nav-next', title: 'Go to the next stop', text: 'Tap this arrow to move to the next part of his life. On a phone you can also swipe up; on a computer, scroll.' },
  { sel: '.dots', title: 'Jump to any stop', text: 'Each circle is one stop in his life. Tap any circle to go straight there.' },
  { sel: '[data-menu-open]', title: 'The menu', text: 'Open the menu for his full story, his photos, the eulogy and the campfire.' },
  { sel: '[data-jbar]', title: 'Bringing Tedy home', text: 'Tap here to follow his journey home, live, from Nairobi to Amairo.' },
  { sel: '[data-tour-help]', title: 'Need help again?', text: 'Tap this button any time to see this guide again.' },
];

const GATE: Step[] = [
  { sel: '.vigil', title: 'Start here', text: 'Tap the red "Light a candle" button to remember Tedy. Then tap "Start the journey" to walk through his life, one stop at a time.' },
  { sel: '.homeward', title: 'Bringing Tedy home', text: 'Tap here to follow his journey home, live.' },
  { sel: '[data-menu-open]', title: 'The menu', text: 'Open the menu for his full story, his photos, the eulogy and the campfire.' },
  { sel: '[data-tour-help]', title: 'Need help again?', text: 'Tap this button any time to see this guide again.' },
];

let active = false;

function visible(el: Element | null): el is HTMLElement {
  if (!el) return false;
  const r = el.getBoundingClientRect();
  const s = getComputedStyle(el);
  return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && Number(s.opacity) > 0.05 &&
    r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
}

function make(cls: string) {
  const d = document.createElement('div');
  d.className = cls;
  return d;
}

export function runTour(steps: Step[], key = KEY) {
  const host = document.querySelector<HTMLElement>('dialog[open]') || document.body;
  if (active || (host === document.body && document.documentElement.classList.contains('is-paused'))) return;
  const list = steps.filter((s) => visible(document.querySelector(s.sel)));
  if (!list.length) return;
  active = true;
  const shade = make('tour-shade');
  const ring = make('tour-ring');
  const card = make('tour-card');
  card.setAttribute('role', 'dialog');
  card.innerHTML =
    '<p class="tour-count"></p><h3 class="tour-title"></h3><p class="tour-text"></p><p class="tour-hint"></p>' +
    '<div class="tour-actions"><button type="button" class="tour-skip">Skip</button>' +
    '<span></span><button type="button" class="tour-back">Back</button>' +
    '<button type="button" class="tour-next">Next</button></div>';
  host.append(shade, ring, card);
  let i = 0;
  let raf = 0;

  const place = () => {
    const t = document.querySelector<HTMLElement>(list[i].sel);
    if (t) {
      const r = t.getBoundingClientRect();
      const pad = 8;
      const hs = getComputedStyle(host);
      const o = host !== document.body && (hs.transform !== 'none' || hs.filter !== 'none') ? host.getBoundingClientRect() : { left: 0, top: 0 };
      ring.style.cssText = `left:${r.left - pad - o.left}px;top:${r.top - pad - o.top}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`;
      const cw = Math.min(320, innerWidth - 24);
      card.style.width = `${cw}px`;
      const ch = card.offsetHeight;
      const below = r.bottom + pad + 12;
      const top = below + ch < innerHeight - 12 ? below : Math.max(12, r.top - pad - 12 - ch);
      const left = Math.min(Math.max(12, r.left + r.width / 2 - cw / 2), innerWidth - cw - 12);
      card.style.left = `${left - o.left}px`;
      card.style.top = `${top - o.top}px`;
    }
    raf = requestAnimationFrame(place);
  };

  const show = () => {
    const s = list[i];
    card.querySelector('.tour-count')!.textContent = `${i + 1} of ${list.length}`;
    card.querySelector('.tour-title')!.textContent = s.title;
    card.querySelector('.tour-text')!.textContent = s.text;
    card.querySelector('.tour-hint')!.textContent = '';
    card.querySelector<HTMLButtonElement>('.tour-back')!.hidden = i === 0;
    card.querySelector('.tour-next')!.textContent = i === list.length - 1 ? 'Got it' : 'Next';
  };

  const end = () => {
    cancelAnimationFrame(raf);
    shade.remove();
    ring.remove();
    card.remove();
    active = false;
    try {
      localStorage.setItem(key, '1');
    } catch {
      active = false;
    }
    removeEventListener('keydown', onKey, true);
    document.removeEventListener('astro:before-swap', end);
  };
  const go = (d: number) => {
    if (i + d >= list.length) return end();
    i = Math.max(0, i + d);
    show();
  };
  const onKey = (e: KeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Escape') end();
    else if (e.key === 'ArrowRight' || e.key === 'Enter') go(1);
    else if (e.key === 'ArrowLeft') go(-1);
    e.preventDefault();
  };
  const block = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
  };

  card.querySelector('.tour-next')!.addEventListener('click', () => go(1));
  card.querySelector('.tour-back')!.addEventListener('click', () => go(-1));
  card.querySelector('.tour-skip')!.addEventListener('click', end);
  shade.addEventListener('click', (e) => {
    const t = document.querySelector<HTMLElement>(list[i].sel);
    const r = t?.getBoundingClientRect();
    if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
      end();
      const hit = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      (hit?.closest<HTMLElement>('button, a') || hit)?.click();
      return;
    }
    card.querySelector('.tour-hint')!.textContent = 'Tap Next to continue, or Skip to explore on your own.';
    card.classList.remove('is-nudge');
    void card.offsetWidth;
    card.classList.add('is-nudge');
  });
  shade.addEventListener('wheel', block, { passive: false });
  shade.addEventListener('touchmove', block, { passive: false });
  addEventListener('keydown', onKey, true);
  document.addEventListener('astro:before-swap', end);
  show();
  place();
}

function startForPage() {
  if (!document.querySelector('[data-trail]')) {
    location.href = '/?tour=1';
    return;
  }
  const gated = document.documentElement.classList.contains('is-gated');
  runTour(gated ? GATE : TRAIL, gated ? GATE_KEY : KEY);
}

let watch = 0;

function arm() {
  clearInterval(watch);
  const trail = document.querySelector<HTMLElement>('[data-trail]');
  if (!trail) return;
  const forced = new URLSearchParams(location.search).has('tour');
  if (forced) history.replaceState(history.state, '', location.pathname + location.hash);
  const seen = (k: string) => {
    try {
      return localStorage.getItem(k) === '1';
    } catch {
      return true;
    }
  };
  if (forced) {
    window.setTimeout(startForPage, 1200);
    return;
  }
  if (!seen(GATE_KEY)) {
    window.setTimeout(() => {
      if (document.documentElement.classList.contains('is-gated')) runTour(GATE, GATE_KEY);
    }, 2000);
  }
  if (seen(KEY)) return;
  let since = 0;
  watch = window.setInterval(() => {
    const ok = trail.dataset.at === 'mid' && !document.documentElement.classList.contains('is-paused');
    if (!ok) {
      since = 0;
      return;
    }
    since = since || performance.now();
    if (performance.now() - since > 1500) {
      clearInterval(watch);
      runTour(TRAIL);
    }
  }, 400);
}

document.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('[data-tour-help]')) startForPage();
});
document.addEventListener('astro:page-load', arm);
document.addEventListener('astro:before-swap', () => clearInterval(watch));

const CHAPTER_KEY = 'tedy-tour-chapter';
const CHAPTER: Step[] = [
  { sel: '.sheet .ch-thumbs', title: 'More photos', text: 'This chapter has more photos. Tap a small photo to see it, or use the arrows.' },
  { sel: '.sheet .ch-next', title: 'Next photo', text: 'Tap the arrow to see the next photo. The photos also change on their own.' },
  { sel: '.sheet .ch-text', title: 'His story', text: 'Scroll down to read the story of this part of his life.' },
  { sel: '.sheet .sheet-next', title: 'Next chapter', text: 'Tap here to go straight to the next chapter.' },
  { sel: '.sheet [data-resume]', title: 'Back to the walk', text: 'Tap here to close this chapter and continue walking with Tedy.' },
];

let sheetWatch = 0;

function armSheet() {
  clearInterval(sheetWatch);
  if (!document.querySelector('[data-sheet]')) return;
  try {
    if (localStorage.getItem(CHAPTER_KEY) === '1') return;
  } catch {
    return;
  }
  let since = 0;
  sheetWatch = window.setInterval(() => {
    if (!document.querySelector('dialog[data-sheet][open]') || active) {
      since = 0;
      return;
    }
    since = since || performance.now();
    if (performance.now() - since > 900) {
      clearInterval(sheetWatch);
      runTour(CHAPTER, CHAPTER_KEY);
    }
  }, 300);
}

document.addEventListener('astro:page-load', armSheet);
document.addEventListener('astro:before-swap', () => clearInterval(sheetWatch));
