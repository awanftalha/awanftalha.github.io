// The Showcase / Case study tabs. The highlight glides on the compositor, the
// old view slides out as the new one slides in from the other side, and each
// view remembers how far it was scrolled.
import { start } from './case.js';

const bar = document.querySelector('[data-views]');
if (bar) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tabs = [...bar.querySelectorAll('[role=tab]')];
  const panel = { showcase: document.getElementById('showcase'), study: document.getElementById('case-study') };
  const pos = { showcase: 0, study: 0 };
  let now = bar.dataset.on, run = null;

  const mark = (k) => {
    bar.dataset.on = k;
    tabs.forEach((t) => { const on = t.dataset.view === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
  };
  const jump = (y) => {
    const l = window.__lenis;
    if (l) { l.resize(); l.scrollTo(y, { immediate: true, force: true }); }
    window.scrollTo({ top: y, behavior: 'instant' });
  };

  /* Its first pictures, fetched while the visitor reads, so the switch is instant. */
  const warm = () => [...panel.study.querySelectorAll('img')].slice(0, 4).forEach((i) => { i.fetchPriority = 'low'; i.loading = 'eager'; });

  function show(k, { y = pos[k], focus = false } = {}) {
    if (k === now) return;
    run?.();                                        // finish a change still on its way
    const from = panel[now], to = panel[k], left = scrollY, dir = k === 'study' ? 1 : -1;
    pos[now] = left; now = k; mark(k);
    history.replaceState(history.state, '', k === 'study' ? '#case-study' : location.pathname + location.search);

    const swap = () => {
      if (calm) from.hidden = true;
      else { from.classList.add('is-leaving'); from.style.top = `${y - left}px`; }   // stays where it was on screen
      to.hidden = false;
      jump(y);
      if (k === 'study') start();
      window.ScrollTrigger?.refresh();
      if (focus) tabs.find((t) => t.dataset.view === k).focus({ preventScroll: true });
    };
    if (calm) return swap();

    const shift = Math.min(innerWidth * 0.28, 360), anims = [];
    let timer, done = false, swapped = false;
    const end = () => {
      if (done) return;
      done = true; run = null; clearTimeout(timer);
      if (!swapped) swap();
      from.hidden = true; from.classList.remove('is-leaving'); from.style.top = '';
      anims.forEach((a) => a.cancel());             // nothing is left on the views afterwards
    };
    run = end;
    anims.push(from.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, offset: 0.82 }, { opacity: 0, transform: `translate3d(${-dir * shift}px,0,0)` }],
      { duration: 320, easing: 'cubic-bezier(.4,0,.9,.6)', fill: 'forwards' }));
    timer = setTimeout(() => {
      swapped = true; swap();
      const a = to.animate(
        [{ opacity: 0, transform: `translate3d(${dir * shift}px,0,0)` }, { opacity: 1, offset: 0.7 }, { opacity: 1, transform: 'none' }],
        { duration: 680, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      anims.push(a); a.onfinish = end;
    }, 250);
  }

  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t.dataset.view));
    t.addEventListener('pointerenter', warm, { once: true });
    t.addEventListener('keydown', (e) => {
      const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      const next = tabs[(n + tabs.length) % tabs.length];
      next.focus(); show(next.dataset.view);
    });
  });
  document.querySelectorAll('[data-open-study]').forEach((b) => b.addEventListener('click', () => show('study', { y: 0, focus: true })));
  addEventListener('hashchange', () => {
    const t = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (t && now !== 'study' && panel.study.contains(t)) { show('study', { y: 0 }); run?.(); t.scrollIntoView(); }
  });

  mark(now);
  if (now === 'study') start();
  addEventListener('load', () => (window.requestIdleCallback ?? setTimeout)(warm), { once: true });
}
