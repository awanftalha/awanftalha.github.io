/* The hero sphere: orange dots that turn, breathe, and have signal waves
   sweeping across them, behind the hero text. As the visitor scrolls, the
   dots leave the sphere and spread over the whole screen, where they stay
   behind the page as a quiet background. Scrolling back to the top gathers
   them again. Nothing here reacts to the cursor.

   Drawn with WebGL (no libraries): the graphics card moves every dot, so it
   costs next to nothing while the page scrolls. Without WebGL the page just
   has no dots. Visitors who ask for reduced motion get a still sphere that
   scrolls away with the hero. Its size is --orb-size in home.css. */

const CFG = {
  rotateSpeed: 0.55,   // radians per second (it speeds up and eases off around this)
  tilt: 0.38,          // how far the top leans towards you, so the bands curve
  perspective: 4,      // camera distance in sphere radii; smaller = stronger depth
  pulseEvery: 1.6,     // seconds between signal waves sweeping across
  spreadOver: 0.8,     // screens of scrolling it takes to spread out completely
  follow: 4.5,         // how quickly the dots catch up with the scroll; lower is softer
  stagger: 0.3,        // how much later the middle of the sphere leaves than its edge
  drift: 12,           // pixels each dot wanders once spread out
  areaPerDot: 950,     // square pixels of screen per spread dot; small screens show fewer
};
const TAU = Math.PI * 2;
const SECTORS = 36;

const VERT = `
attribute vec3 aPos;      // on the unit sphere
attribute vec4 aRand;     // tint, size, phase, speed
attribute vec4 aGoal;     // x and y on screen (-0.5 to 0.5), delay, 0..1 for thinning
uniform vec2 uView;       // screen, CSS pixels
uniform vec2 uCentre;     // middle of the sphere, CSS pixels
uniform vec3 uText;       // half the text block, and how far it has risen off the middle
uniform vec3 uFronts;     // where the three waves are
uniform vec2 uSpin, uTilt;
uniform float uR, uDot, uDpr, uTime, uSpread, uKeep;
varying vec4 vColour;
varying float vSize;

const float D = ${CFG.perspective.toFixed(1)};
const vec3 ORANGE = vec3(244., 116., 28.) / 255.;
const vec3 PEACH = vec3(255., 192., 152.) / 255.;
const vec3 SPARK = vec3(255., 166., 92.) / 255.;

float pulse(float d) { return exp(-d * d / 0.0289); }

void main() {
  // Spin around the vertical axis, then lean the top towards the viewer
  float x = aPos.x * uSpin.x + aPos.z * uSpin.y;
  float z0 = -aPos.x * uSpin.y + aPos.z * uSpin.x;
  vec3 q = vec3(x, aPos.y * uTilt.x + z0 * uTilt.y, -aPos.y * uTilt.y + z0 * uTilt.x);

  // How strongly the passing waves catch this dot
  float wave = pulse(dot(q, vec3(.3508, -.9021, .2506)) - uFronts.x)
             + pulse(dot(q, vec3(-.8072, .2018, .5549)) - uFronts.y)
             + pulse(dot(q, vec3(.5937, .5442, -.5937)) - uFronts.z);
  wave = min(1., wave * .85);
  float shimmer = sin(uTime * (1.2 + 1.4 * aRand.w) + aRand.z);

  // On the sphere
  vec3 s = q * (1. + .025 * sin(uTime * 2.6)) * (1. + .012 * shimmer + .03 * wave);
  float depth = clamp((s.z + 1.) * .5, 0., 1.);
  float scale = D / (D - s.z) * sqrt(D * D - 1.) / D;
  vec2 ball = s.xy * scale * uR;
  float ballR = uDot * (.34 + .66 * pow(depth, 1.3)) * (.8 + .4 * aRand.y) * (1. + .6 * wave);
  float ballA = clamp((.1 + .9 * pow(depth, 1.8)) * (1. + .6 * wave) + .08 * shimmer * depth, 0., 1.);
  // Quieter behind the words, full strength around them
  vec2 near = (ball + vec2(0., uText.z)) / uText.xy;
  near *= near;
  ballA *= mix(.15, 1., smoothstep(.9, 1.2, sqrt(sqrt(dot(near, near)))));

  // Spread over the screen
  vec2 field = aGoal.xy * uView + ${CFG.drift.toFixed(1)} * vec2(
    sin(uTime * (.14 + .16 * aRand.w) + aRand.z),
    cos(uTime * (.12 + .15 * aRand.x) + aRand.z * 1.7));
  float fieldR = .8 + 1.3 * aRand.y * aRand.y;
  float fieldA = (.2 + .26 * aRand.x + .1 * shimmer) * smoothstep(0., .08, uKeep - aGoal.w);

  // From one to the other, each dot in its own time and on a slight curve
  float e = clamp((uSpread - aGoal.z) / (1. - ${CFG.stagger.toFixed(2)}), 0., 1.);
  e = e * e * e * (e * (e * 6. - 15.) + 10.);
  vec2 from = uCentre + ball, to = uView * .5 + field;
  vec2 way = to - from;
  vec2 at = from + way * e + vec2(-way.y, way.x) * .1 * sin(e * 3.14159);

  float r = mix(ballR, fieldR, e);
  float tint = clamp(mix(depth * 1.15 - .05, .55, e) + (aRand.x - .5) * .35, 0., 1.);
  vec3 c = mix(mix(PEACH, ORANGE, tint), SPARK, wave * (.4 + .6 * depth) * (1. - e));
  vColour = vec4(c, mix(ballA, fieldA, e));
  vSize = r * 2. * uDpr + 1.5;
  gl_PointSize = vSize;
  gl_Position = vec4(at.x / uView.x * 2. - 1., 1. - at.y / uView.y * 2., 0., 1.);
}`;

const FRAG = `
precision mediump float;
varying vec4 vColour;
varying float vSize;
void main() {
  float d = length(gl_PointCoord - .5) * vSize;
  float a = vColour.a * clamp(vSize * .5 - d, 0., 1.);
  gl_FragColor = vec4(vColour.rgb * a, a);
}`;

/* Seeded random numbers: the sphere is built the same way every time. */
function mulberry32(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Indices 0..n-1 in an order that walks round the middle sector by sector,
   and outwards within each. Two sets of points put in this order pair up so
   that every dot travels outwards, and none cross the middle. */
function radialOrder(n, x, y) {
  const angle = new Float32Array(n), dist = new Float32Array(n);
  for (let i = 0; i < n; i++) { angle[i] = Math.atan2(y[i], x[i]); dist[i] = Math.hypot(x[i], y[i]); }
  const all = Array.from({ length: n }, (_, i) => i).sort((a, b) => angle[a] - angle[b]);
  const out = [];
  for (let s = 0; s < SECTORS; s++) {
    out.push(...all.slice(Math.round((s * n) / SECTORS), Math.round(((s + 1) * n) / SECTORS)).sort((a, b) => dist[a] - dist[b]));
  }
  return { order: out, dist };
}

export function initOrb() {
  const wrap = document.querySelector('[data-orb]');
  const canvas = wrap && wrap.querySelector('canvas');
  const text = document.querySelector('.hero__text');
  const glow = wrap && wrap.querySelector('.hero__glow');
  const intro = document.querySelector('.hero__intro');
  const gl = canvas && canvas.getContext('webgl', { antialias: false, depth: false, powerPreference: 'low-power' });
  if (!gl || !glow || !text || !intro) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) wrap.classList.add('is-still');

  // --------------------------------------------------------------- Dots
  const small = window.innerWidth < 768;
  const bands = small ? 28 : 38, perBand = small ? 60 : 82;
  const rand = mulberry32(20261112);
  const pos = [], rnd = [];
  for (let b = 0; b < bands; b++) {
    const lat = -Math.PI / 2 + ((b + 0.5) / bands) * Math.PI;
    const ring = Math.cos(lat);
    const n = Math.max(3, Math.round(perBand * ring));
    for (let k = 0; k < n; k++) {
      const lon = b * 2.39996 + (k / n) * TAU;   // golden angle, so bands don't line up
      pos.push(ring * Math.cos(lon), -Math.sin(lat), ring * Math.sin(lon));
      rnd.push(rand(), rand(), rand() * TAU, rand());
    }
  }
  const N = pos.length / 3;
  // Places on the screen, evenly scattered (the R2 sequence), a little past its edges
  const gx = new Float32Array(N), gy = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    gx[i] = (((i + 1) * 0.7548776662) % 1 - 0.5) * 1.04;
    gy[i] = (((i + 1) * 0.5698402910) % 1 - 0.5) * 1.04;
  }
  const places = radialOrder(N, gx, gy).order;
  const goal = new Float32Array(N * 4);

  // --------------------------------------------------------------- WebGL
  let U = null, goalBuffer = null;
  function setup() {
    const program = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(program, sh);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    const attribute = (name, size, data, usage) => {
      const buffer = gl.createBuffer(), at = gl.getAttribLocation(program, name);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
      return buffer;
    };
    attribute('aPos', 3, new Float32Array(pos), gl.STATIC_DRAW);
    attribute('aRand', 4, new Float32Array(rnd), gl.STATIC_DRAW);
    goalBuffer = attribute('aGoal', 4, goal, gl.DYNAMIC_DRAW);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    U = new Proxy({}, { get: (seen, name) => (seen[name] ??= gl.getUniformLocation(program, name)) });
    return true;
  }

  // ------------------------------------------------------------- Layout
  let W = 0, H = 0, dpr = 1, R = 0, cx = 0, cy = 0, tw = 1, th = 1;
  function measure() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    W = w; H = h;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(W * dpr), ph = Math.round(H * dpr);
    if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
    // The sphere sits exactly behind the text
    const box = text.getBoundingClientRect();
    cx = box.left + box.width / 2;
    cy = box.top + box.height / 2 + window.scrollY;
    tw = intro.offsetWidth / 2; th = box.height / 2;
    R = glow.offsetWidth / 2 / 1.6;   // the glow is 1.6x the sphere (home.css)
    glow.style.left = `${cx}px`;
    glow.style.top = `${cy}px`;
    draw();
  }

  // ------------------------------------------------------------- Motion
  let time = 0, rotY = 0.6, spread = 0, paired = false;
  const lean = () => CFG.tilt + 0.06 * Math.sin(time * 0.7);

  // Give every dot its place on the screen, from where it is on the sphere now
  function pair() {
    const c = Math.cos(rotY), s = Math.sin(rotY), ct = Math.cos(lean()), st = Math.sin(lean());
    const x = new Float32Array(N), y = new Float32Array(N);
    for (let i = 0; i < N; i++) {
      const px = pos[i * 3], py = pos[i * 3 + 1], pz = pos[i * 3 + 2];
      const z0 = -px * s + pz * c;
      const k = CFG.perspective / (CFG.perspective + py * st - z0 * ct);
      x[i] = (px * c + pz * s) * k;
      y[i] = (py * ct + z0 * st) * k;
    }
    const { order, dist } = radialOrder(N, x, y);
    for (let n = 0; n < N; n++) {
      const i = order[n], g = places[n];
      goal[i * 4] = gx[g];
      goal[i * 4 + 1] = gy[g];
      goal[i * 4 + 2] = CFG.stagger * Math.min(1, Math.max(0, 1 - dist[i]) * 0.75 + rnd[i * 4 + 3] * 0.25);
      goal[i * 4 + 3] = (g * 0.618034) % 1;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, goalBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, goal);
    paired = true;
  }

  function update(dt) {
    time += dt;
    const want = Math.min(1, Math.max(0, window.scrollY / (H * CFG.spreadOver)));
    spread += (want - spread) * (1 - Math.exp(-dt * CFG.follow));
    if (Math.abs(want - spread) < 0.0005) spread = want;
    if (spread === 0) paired = false; else if (!paired) pair();
    // Spins faster and eases off in a slow rhythm, like it's working through
    // something, and comes to rest as the dots leave
    const surge = 1 + 0.45 * Math.sin(time * 0.9) + 0.2 * Math.sin(time * 2.3 + 1);
    rotY += CFG.rotateSpeed * surge * dt * (1 - spread);
  }

  function draw() {
    if (!U || !R) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uView, W, H);
    // The sphere rises with the text, at half its pace
    const rise = still ? 0 : Math.min(window.scrollY, H) * 0.5;
    gl.uniform2f(U.uCentre, cx, cy - rise);
    gl.uniform3f(U.uText, tw, th, rise);
    // Each wave crosses the sphere, then waits a beat off the far side
    const front = (offset) => -1.4 + ((time / CFG.pulseEvery + offset) % 1) * 3.4;
    gl.uniform3f(U.uFronts, front(0), front(0.5), front(0.25));
    gl.uniform2f(U.uSpin, Math.cos(rotY), Math.sin(rotY));
    gl.uniform2f(U.uTilt, Math.cos(lean()), Math.sin(lean()));
    gl.uniform1f(U.uR, R);
    gl.uniform1f(U.uDot, Math.max(1.9, R * 0.0115));
    gl.uniform1f(U.uDpr, dpr);
    gl.uniform1f(U.uTime, time);
    gl.uniform1f(U.uSpread, spread);
    gl.uniform1f(U.uKeep, Math.min(1.1, (W * H) / (N * CFG.areaPerDot)));
    gl.drawArrays(gl.POINTS, 0, N);
    if (still) return;
    glow.style.opacity = Math.max(0, 1 - spread * 1.8) * (0.85 + 0.15 * Math.sin(time * 2.6));
    glow.style.transform = `translate(-50%, -50%) translateY(${-rise}px)`;
  }

  // --------------------------------------------------------------- Loop
  // Once the dots are spread they only drift, so half the frames are enough.
  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (spread === 1 && now - last < 30 && window.scrollY > H * CFG.spreadOver) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    if (!U) return;
    update(dt);
    draw();
  }

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); U = null; });
  canvas.addEventListener('webglcontextrestored', () => { setup(); draw(); });
  if (!setup()) return;
  const ro = new ResizeObserver(measure);
  ro.observe(canvas);
  ro.observe(text);
  measure();
  if (still) return;
  // The first frame is drawn straight away; the motion starts once the page
  // has loaded and the browser is idle, so it never competes with it appearing.
  const go = () => requestAnimationFrame(frame);
  const begin = () => ('requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 300));
  if (document.readyState === 'complete') begin(); else addEventListener('load', begin, { once: true });
}
