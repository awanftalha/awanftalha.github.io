/* Smooth scrolling for mouse wheels, trackpads and the keyboard (Lenis, served
   from home/vendor). Touch keeps the phone's own scrolling. In-page links
   glide to their target and stop clear of the nav (scroll-padding-top in
   home.css). Kept in step with ScrollTrigger when GSAP is here. Off for
   visitors who ask for reduced motion. window.__lenis lets other scripts
   pause it (the mobile menu, the lightbox). */

import Lenis from '../vendor/lenis-1.3.32.min.mjs';

export function initSmoothScroll() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const gsap = window.gsap;
  const lenis = new Lenis({
    lerp: 0.085,               // how quickly it catches up: lower is floatier
    smoothKeyboard: true,      // space, Page Up/Down, Home/End and the arrows glide too
    allowNestedScroll: true,   // wide tables and the contents rail scroll on their own
    stopInertiaOnNavigate: true,
    anchors: true,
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
