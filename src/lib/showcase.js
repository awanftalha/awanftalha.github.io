// Build-time loader for src/showcases/<slug>/: page.html, app.css and app.js.
// {{i:name}} (Phosphor) and {{m:name}} (Material Symbols) become inline icons,
// img/x becomes /assets/showcase/<slug>/x. Images after the opening load lazily.
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.resolve('src/showcases');
const read = (...p) => fs.readFileSync(path.join(DIR, ...p), 'utf8');
const FONTS = { 'Plus Jakarta Sans': 'jakarta', Outfit: 'outfit', Geist: 'geist', 'Host Grotesk': 'host-grotesk' };

const icons = (s) => s.replace(/\{\{([im]):([\w-]+)\}\}/g, (_, lib, name) =>
  read('icons', `${lib}-${name}.svg`).trim().replace(/<svg [^>]*>/, lib === 'i'
    ? '<svg class="ico" viewBox="0 0 256 256" aria-hidden="true">'
    : '<svg class="ms" viewBox="0 -960 960 960" aria-hidden="true">'));

export const hasShowcase = (slug) => fs.existsSync(path.join(DIR, slug, 'page.html'));

export function showcase(slug) {
  const files = (s) => s.replace(/(["(])img\//g, `$1/assets/showcase/${slug}/`);
  let html = files(icons(read(slug, 'page.html')));
  const open = html.indexOf('</section>');           // the interactive opening
  html = html.slice(0, open) + html.slice(open).replace(/<img /g, '<img loading="lazy" decoding="async" ');
  const css = files(read(slug, 'app.css'));
  const app = icons(read(slug, 'app.js'));
  const shared = /^const \$=/m.test(app) ? '' : read('shared.js');   // Idea Recorder brings its own helpers
  const tiles = shared ? "$$('.tile').forEach(t=>seen(t,()=>t.classList.add('in'),.3));\n" : '';
  const js = `document.documentElement.classList.add('js-sc');(()=>{${shared}${tiles}${app}\n})();`.replace(/<\/script/g, '<\\/script');
  const face = css.match(/--app:\s*"([^"]+)"/)?.[1] ?? 'Plus Jakarta Sans';
  return { html, css, js, font: FONTS[face] && `/home/fonts/${FONTS[face]}.woff2` };
}
