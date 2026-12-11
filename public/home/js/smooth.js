/* Smooth scrolling for mouse wheels and trackpads (Lenis, from jsDelivr
   like GSAP, imported as a module so it keeps its names to itself). Touch
   keeps the phone's own scrolling. In-page links glide to their target.
   Kept in step with ScrollTrigger when GSAP is here. Off for visitors who
   ask for reduced motion. window.__lenis lets other scripts pause it (the
   mobile menu, the lightbox). */

const LENIS = 'https://cdn.jsdelivr.net/npm/lenis@1.1.20/dist/lenis.mjs';

export async function initSmoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  let Lenis;
  try { ({ default: Lenis } = await import(LENIS)); } catch { return null; }   // offline: native scrolling
  const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 0;
  const gsap = window.gsap;
  const lenis = new Lenis({
    lerp: 0.1,                 // how quickly it catches up: lower is floatier
    anchors: { offset: -navH },
    autoRaf: !gsap,
  });
  if (gsap) {
    if (window.ScrollTrigger) lenis.on('scroll', window.ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  window.__lenis = lenis;
  return lenis;
}
