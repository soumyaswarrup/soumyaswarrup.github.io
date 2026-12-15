import * as THREE from 'three';
import { PROJECTS, TRAILS } from './data.js';
import { screenMountain } from './screens.js';
import { landmark, milestone, tickers } from './landmarks.js';
const $ = s => document.querySelector(s), root = document.documentElement;
const N = PROJECTS.length, GAP = 64, FIRST = 46, START = 6, D = i => FIRST + GAP * i, END = D(N - 1) + 74;
const RM = matchMedia('(prefers-reduced-motion:reduce)').matches, small = Math.min(innerWidth, innerHeight) < 600;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
let seed = 3;
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed * 17.3) * 43758.5453; return s - Math.floor(s) };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v) };
const ridged = (x, y) => { let a = .55, s = 0; for (let k = 0; k < 4; k++) { const n = 1 - Math.abs(2 * noise(x, y) - 1); s += a * n * n; x *= 2.1; y *= 2.1; a *= .48 } return s };
const pathX = d => 9 * Math.sin(d * .017 + seed) + 3.4 * Math.sin(d * .043 + seed * 2);
const baseY = d => 5 * Math.sin(d * .013 + seed) + d * .022;
let spots = [], lands = [], peaks = [];               // landmark pads: {x,z,water}
const side = i => i % 2 ? -1 : 1;
function height(x, z) {
  const d = -z, dx = x - pathX(d), a = Math.abs(dx), b = baseY(d);
  let y = b + sm(2.4, 12, a) * (noise(x * .13, z * .13) - .35) * 2.2;
  const open = dx < 0 ? .72 : 1;
  y += Math.pow(Math.max(0, a - 15), 1.16) * .2 * open + sm(20, 85, a) * ridged(x * .017 + 9, z * .017) * 62 * open;
  for (const s of spots) { const S = s.r || 8; if (Math.abs(z - s.z) > S + 22) continue; const r = Math.hypot(x - s.x, z - s.z), k = 1 - sm(S, S + (s.r ? 20 : 12), r); if (k > 0) { y = lerp(y, s.y, k); if (s.water) y -= 2.4 * (1 - sm(5.5, 11, r)) } }
  return y;
}
/* ---------- renderer ---------- */
const canvas = $('#trek canvas'), stage = $('#trek .stage');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !small, powerPreference: 'high-performance' }) } catch (e) { root.classList.add('flat'); throw e }
let dpr = Math.min(devicePixelRatio || 1, small ? 1.5 : 1.75); renderer.setPixelRatio(dpr);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .08, 2400); cam.rotation.order = 'YXZ'; scene.add(cam);
scene.fog = new THREE.Fog(0, 30, 330);
const C = h => new THREE.Color(h);
const PAL = {
  himachal: { day: { top: '#7fb6d6', mid: '#cfe5e6', low: '#fbe9cd', fog: '#e4e6df', far: ['#eef0f2', '#c2cfdf', '#9fb3bd'], line: ['#8296bd', '#5b739f', '#4f6f7a'] }, night: { top: '#070b1c', mid: '#141c3f', low: '#3a3f74', fog: '#1d2447', far: ['#4d578e', '#333c6e', '#222a52'], line: ['#a9b4e6', '#7884bd', '#55608f'] } },
  uttarakhand: { day: { top: '#86b3c9', mid: '#f3dcc4', low: '#f7bf93', fog: '#eed9c6', far: ['#f9ebe2', '#d9b7ad', '#a99aa6'], line: ['#b57f82', '#8c6078', '#6a5a78'] }, night: { top: '#080a1e', mid: '#211c48', low: '#5b3f6d', fog: '#2a2449', far: ['#625a94', '#443d73', '#2c2852'], line: ['#bdb1ea', '#8d80c0', '#655a95'] } }
};
let night = root.dataset.theme === 'light' ? 0 : 1, nightT = night, trail = 'himachal';
const mix = (k, i) => { const p = PAL[trail], a = i === undefined ? p.day[k] : p.day[k][i], b = i === undefined ? p.night[k] : p.night[k][i]; return C(a).lerp(C(b), night) };
/* lights */
const hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1), sun = new THREE.DirectionalLight(0xffffff, 1); sun.position.set(-60, 70, 20); scene.add(hemi, sun);
const blaze = new THREE.PointLight('#ff9a3d', 0, 24, 1.3); scene.add(blaze);
const lamp = new THREE.SpotLight(0xffe2b0, 0, 60, .5, .75, 1.1); lamp.position.set(0, .25, 0); lamp.target.position.set(0, -1.6, -9); cam.add(lamp, lamp.target);
/* ---------- sky ---------- */
const sky = new THREE.Group(); scene.add(sky);
function milky() { // soft band of light, drawn once
  const W = 1024, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(21); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'lighter';
  const blob = (X, Y, R, col) => { for (const o of [-W, 0, W]) { if (X + o < -R || X + o > W + R) continue; const g = x.createRadialGradient(X + o, Y, 0, X + o, Y, R); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X + o - R, Y - R, R * 2, R * 2) } };
  for (let i = 0; i < 520; i++) { const X = r() * W, q = (r() + r() + r()) / 3 - .5, R = 14 + r() * 46; blob(X, H / 2 + q * 170 + Math.sin(X / W * Math.PI * 4) * 12, R, `rgba(${88 + r() * 40 | 0},${84 + r() * 30 | 0},${130 + r() * 40 | 0},${.05 + r() * .09})`) }
  x.globalCompositeOperation = 'multiply'; for (let i = 0; i < 130; i++) { const X = r() * W, R = 10 + r() * 26; for (const o of [-W, 0, W]) { const g = x.createRadialGradient(X + o, H / 2 + (r() - .5) * 50, 0, X + o, H / 2, R); g.addColorStop(0, 'rgba(24,22,48,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(X + o - R, H / 2 - R * 2, R * 2, R * 4) } }
  x.globalCompositeOperation = 'source-over'; const q = document.createElement('canvas'); q.width = 200; q.height = 50; const y = q.getContext('2d'); y.imageSmoothingQuality = x.imageSmoothingQuality = 'high'; y.drawImage(c, 0, 0, 200, 50); x.drawImage(q, 0, 0, W, H);
  const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return t }
const skyU = { top: { value: C('#000') }, mid: { value: C('#000') }, low: { value: C('#000') }, n: { value: 1 }, t: { value: 0 }, mw: { value: milky() } };
const dome = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: skyU,
  vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 v;uniform vec3 top,mid,low;uniform float n;
  uniform sampler2D mw;
  void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(low,mid,smoothstep(0.,.24,y));c=mix(c,top,smoothstep(.18,.75,y));
  vec3 A=vec3(.62,.5,.6)/.998,U=normalize(cross(A,vec3(0.,1.,0.))),W=cross(A,U);float b=dot(d,A);
  if(n>.01&&abs(b)<.5){float an=atan(dot(d,W),dot(d,U))/6.28318+.5;c+=n*texture2D(mw,vec2(an,b+.5)).rgb*smoothstep(.02,.3,y);}
  gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` })); dome.renderOrder = -20; sky.add(dome);
const starMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: skyU.t, n: skyU.n, px: { value: dpr } },
  vertexShader: 'attribute vec2 s;varying float a;uniform float t,n,px;void main(){a=n*(.45+.55*sin(t*(.6+s.y*2.2)+s.y*40.));gl_PointSize=s.x*px;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.96,.87,a*smoothstep(.5,.1,r));}' });
{ const r = rng(5), n = small ? 1100 : 2000, p = [], s = []; for (let i = 0; i < n; i++) { const u = r() * Math.PI * 2, y = Math.pow(r(), .8) * .96 + .03, q = Math.sqrt(1 - y * y); p.push(Math.cos(u) * q * 1300, y * 1300, Math.sin(u) * q * 1300); const b = r(); s.push(b > .97 ? 4.2 : b > .8 ? 2.6 : 1.7, r()) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('s', new THREE.Float32BufferAttribute(s, 2)); const o = new THREE.Points(g, starMat); o.renderOrder = -19; o.frustumCulled = false; sky.add(o) }
function tex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
const orb = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(256, 256, (x, w) => { const g = x.createRadialGradient(128, 128, 44, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 46, 0, 7); x.fill() }), depthWrite: false, fog: false, transparent: true })); orb.renderOrder = -18; sky.add(orb);
/* pencil ridges on the horizon */
const ridges = [];
function makeRidge(k) {
  const W = small ? 2048 : 4096, H = 512, r = rng(seed * 31 + k * 7), amp = [300, 190, 110][k], base = [330, 400, 455][k], pts = []; const f = [7, 11, 16][k];
  for (let i = 0; i <= 420; i++) { const u = i / 420 * f; const e = ridged(u + k * 13 + seed, k * 3.1); pts.push([i / 420 * W, base - amp * Math.min(1, e * 1.05) + (r() - .5) * 5]) }
  const shape = x => { x.beginPath(); x.moveTo(0, H); pts.forEach(p => x.lineTo(p[0], p[1])); x.lineTo(W, H); x.closePath() };
  const fill = tex(W, H, x => { x.fillStyle = '#fff'; shape(x); x.fill() }), line = tex(W, H, x => { x.save(); shape(x); x.clip(); x.strokeStyle = '#fff'; x.lineCap = 'round';
    for (let i = 2; i < 418; i++) { const sl = (pts[i + 2][1] - pts[i - 2][1]) / (pts[i + 2][0] - pts[i - 2][0]); if (sl > .1) for (let q = 0; q < 4; q++) { const L = (30 + r() * 46) * (1.2 - k * .25), X = pts[i][0] + q * 15, Y = pts[i][1] + 4 + q * 38 * (1 - k * .2) + r() * 12; x.globalAlpha = .55; x.lineWidth = 2.1; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + L * .5, Y + L); x.stroke() } else if (r() < .16) { x.globalAlpha = .3; x.lineWidth = 1.6; const L = 14 + r() * 22, Y = pts[i][1] + 14 + r() * 90; x.beginPath(); x.moveTo(pts[i][0], Y); x.lineTo(pts[i][0] - L * .5, Y + L); x.stroke() } }
    x.restore(); x.globalAlpha = 1; x.strokeStyle = '#fff'; x.lineWidth = 3.4; x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke() });
  const R = [1150, 1050, 950][k], Ht = [430, 330, 250][k], geo = new THREE.CylinderGeometry(R, R, Ht, 48, 1, true, Math.PI - 1.75, 3.5);
  const m = t => new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.BackSide, depthWrite: false, fog: false });
  const a = new THREE.Mesh(geo, m(fill)), b = new THREE.Mesh(geo, m(line)); a.renderOrder = -15 + k * 2; b.renderOrder = -14 + k * 2; a.position.y = b.position.y = Ht / 2 - [75, 78, 84][k]; sky.add(a, b); return { a, b };
}
/* ---------- terrain ---------- */
const landMat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
landMat.onBeforeCompile = s => {
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=position;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 wp;float hh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4375.5);}')
    .replace('#include <opaque_fragment>', `{vec3 fn=normalize(cross(dFdx(wp),dFdy(wp)));float sh=1.-clamp(dot(fn,normalize(vec3(-.6,.7,.2))),0.,1.);float u=wp.y*1.5+(wp.x-wp.z*.6)*1.1;float w=fwidth(u);float cell=floor(u);float brk=step(.36,hh(vec2(cell,floor((wp.z+wp.x*.4)*.45+cell*.37))));float l=smoothstep(.13+w,.13,abs(fract(u)-.5))*brk*smoothstep(.28,.62,sh)*smoothstep(.75,.2,w);outgoingLight=mix(outgoingLight,outgoingLight*.5,l*.85);}
    #include <opaque_fragment>`);
};
let world = null; const flat = { roughness: 1 };
const cone = (() => { const gs = []; const add = (r, h, y) => { const g = new THREE.ConeGeometry(r, h, 6); g.translate(0, y, 0); gs.push(g.toNonIndexed()) }; add(1, 1.7, 1.5); add(.8, 1.5, 2.35); add(.55, 1.4, 3.2); const n = gs.reduce((a, g) => a + g.attributes.position.count, 0), p = new Float32Array(n * 3); let o = 0; gs.forEach(g => { p.set(g.attributes.position.array, o); o += g.attributes.position.array.length }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.computeVertexNormals(); return g })();
function build(name) {
  trail = name; seed = TRAILS[name].seed; tickers.length = 0;
  if (world) { scene.remove(world); world.traverse(o => { o.geometry?.dispose(); if (o.material && o.material !== landMat) { o.material.map?.dispose(); o.material.dispose?.() } }) }
  ridges.splice(0).forEach(r => { sky.remove(r.a, r.b);[r.a, r.b].forEach(m => { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose() }) });
  world = new THREE.Group(); scene.add(world); spots = []; lands = []; peaks.forEach(q => q.userData.unload()); peaks = [];
  const places = TRAILS[name].places;
  const mounts = places.map((p, i) => { const d = D(i) + 33, x = pathX(D(i)) + side(i) * 31; return { x, z: -d, y: baseY(d) - .2, r: 23 } });
  spots = [...mounts, ...places.map((p, i) => { const d = D(i) + 25, x = pathX(d) + side(i) * (p.water ? 10.5 : 9); return { x, z: -d, y: baseY(d) + .35, water: p.water } })];
  /* ground */
  const cols = small ? 56 : 84, rows = small ? 330 : 520, z0 = 50, len = END + 300, pos = [], col = [], idx = [], c = new THREE.Color(), tmp = new THREE.Color();
  for (let j = 0; j <= rows; j++) { const z = z0 - len * j / rows, px = pathX(-z); for (let i = 0; i <= cols; i++) { const u = i / cols * 2 - 1, x = px + Math.sign(u) * (Math.abs(u) * 14 + Math.pow(Math.abs(u), 3) * 125), y = height(x, z); pos.push(x, y, z); const a = Math.abs(x - px), up = y - baseY(-z), q = noise(x * .3, z * .3);
      c.set('#86a86c').lerp(tmp.set('#5f8a52'), sm(7, 22, a) * .9 + q * .2); c.lerp(tmp.set('#a79fb0'), sm(13, 26, up + q * 7)); c.lerp(tmp.set('#f6f3ee'), sm(27, 38, up + q * 9)); c.lerp(tmp.set('#d9c29a'), 1 - sm(1.2, 2.3, a + q * .7)); col.push(c.r, c.g, c.b) } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * (cols + 1) + i, b = a + 1, e = a + cols + 1, f = e + 1; idx.push(a, b, e, b, f, e) }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); const land = new THREE.Mesh(g, landMat); land.frustumCulled = false; world.add(land);
  /* trees */
  const r = rng(seed * 99), T = small ? 520 : 1150, trees = new THREE.InstancedMesh(cone, new THREE.MeshLambertMaterial({ flatShading: true }), T), m = new THREE.Matrix4(), qn = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s3 = new THREE.Vector3(); let n = 0, guard = 0;
  while (n < T && guard++ < T * 12) { const d = r() * (END + 180) - 10, a = 6.5 + Math.pow(r(), 1.5) * 44, x = pathX(d) + (r() < .5 ? -a : a), z = -d; if (spots.some(s => Math.hypot(x - s.x, z - s.z) < (s.r ? 25 : 11.5)) || mounts.some((s, i) => { const ax = pathX(D(i)), az = -D(i), bx = s.x - ax, bz = s.z - az, t = clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz)); return Math.hypot(x - ax - bx * t, z - az - bz * t) < 5 + t * 24 }) || (a < 13 && spots.some(s => !s.r && z - s.z > 0 && z - s.z < 20 && Math.sign(x - pathX(d)) === Math.sign(s.x - pathX(-s.z))))) continue; if (noise(x * .05 + 4, z * .05) < .4 && a < 26) continue; if (d > END - 4 && a < 17) continue; if (d < 78 && x < pathX(d) && a < 40) continue; const y = height(x, z); if (y - baseY(d) > 21) continue; const k = .75 + r() * 1.15; e.set(0, r() * 6.3, 0); m.compose(v.set(x, y - .3, z), qn.setFromEuler(e), s3.set(k, k * (1 + r() * .5), k)); trees.setMatrixAt(n, m); trees.setColorAt(n, c.set('#3c6748').lerp(tmp.set('#57804f'), r())); n++ }
  trees.count = n; trees.frustumCulled = false; world.add(trees);
  /* grass tufts and stones by the trail */
  const G = small ? 900 : 2600, blade = new THREE.ConeGeometry(.028, .34, 3); blade.translate(0, .15, 0); const tuft = new THREE.InstancedMesh(blade, new THREE.MeshLambertMaterial({ flatShading: true }), G); for (let i = 0; i < G; i++) { const d = r() * END, a = 1.9 + Math.pow(r(), 1.6) * 8, x = pathX(d) + (r() < .5 ? -a : a); e.set((r() - .5) * .7, r() * 6, (r() - .5) * .7); m.compose(v.set(x, height(x, -d) - .03, -d), qn.setFromEuler(e), s3.setScalar(.6 + r())); tuft.setMatrixAt(i, m); tuft.setColorAt(i, c.set('#6f9a55').lerp(tmp.set('#c2b463'), r())) } tuft.frustumCulled = false; world.add(tuft);
  const R = small ? 90 : 180, rock = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(.3), new THREE.MeshLambertMaterial({ color: '#b3abb5', flatShading: true }), R); for (let i = 0; i < R; i++) { const d = r() * END, a = 1.8 + r() * 5, x = pathX(d) + (r() < .5 ? -a : a); e.set(r() * 3, r() * 3, 0); m.compose(v.set(x, height(x, -d), -d), qn.setFromEuler(e), s3.set(.5 + r(), .4 + r() * .6, .5 + r())); rock.setMatrixAt(i, m) } rock.frustumCulled = false; world.add(rock);
  /* places */
  mounts.forEach((s, i) => { const q = screenMountain(PROJECTS[i].key, rng(i * 7 + seed)); q.position.set(s.x, s.y, s.z); q.rotation.y = Math.atan2(pathX(D(i)) - s.x, -D(i) - s.z); q.userData.d = D(i); world.add(q); peaks.push(q) });
  places.forEach((p, i) => { const s = spots[i + N], L = landmark(p, rng(i * 13 + seed)); L.position.set(s.x, s.y, s.z); L.rotation.y = side(i) > 0 ? -.42 : .42; L.scale.setScalar(p.kind === 'train' ? .56 : .66); world.add(L); lands.push(L); L.userData.run = tickers.splice(0); L.userData.d = D(i) + 25; const d = D(i) + 7.6, x = pathX(d) + side(i) * 3.3, M = milestone(p.name); M.position.set(x, height(x, -d) - .06, -d); M.rotation.y = side(i) > 0 ? -.34 : .34; world.add(M) });
  for (let k = 0; k < 3; k++) ridges.push(makeRidge(k));
  applyTheme();
}
function applyTheme() {
  skyU.top.value.copy(mix('top')); skyU.mid.value.copy(mix('mid')); skyU.low.value.copy(mix('low')); skyU.n.value = night; scene.fog.color.copy(mix('fog')); scene.fog.far = lerp(360, 260, night);
  hemi.color.set('#fffaf0').lerp(C('#8fa0e8'), night); hemi.groundColor.set('#b9a88c').lerp(C('#1a1f45'), night); hemi.intensity = lerp(1.75, .95, night); sun.color.set('#fff0d0').lerp(C('#a9b8ff'), night); sun.intensity = lerp(2.3, .85, night); lamp.intensity = night * 55;
  ridges.forEach((r, i) => { r.a.material.color.copy(mix('far', i)); r.b.material.color.copy(mix('line', i)) });
  orb.material.color.set('#ffc53d').lerp(C('#fdebb8'), night); const tall = cam.aspect < 1, u = tall ? .22 : lerp(.56, .76, night), y = tall ? .62 : lerp(.4, .4, night); orb.position.set(Math.sin(u) * 1220, y * 1220, -Math.cos(u) * 1220); orb.scale.setScalar(lerp(330, 210, night)); orb.material.opacity = tall ? 0 : 1;
}
/* ---------- projects in the sky: stars at night, paragliders by day ---------- */
const starTex = tex(256, 256, x => { const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.09, 'rgba(255,240,200,1)'); g.addColorStop(.2, 'rgba(255,205,100,.38)'); g.addColorStop(1, 'rgba(255,190,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); x.fillStyle = 'rgba(255,246,220,.95)'; for (const a of [0, Math.PI / 2]) { x.save(); x.translate(128, 128); x.rotate(a); x.beginPath(); x.moveTo(-122, 0); x.quadraticCurveTo(0, -7, 122, 0); x.quadraticCurveTo(0, 7, -122, 0); x.fill(); x.restore() } });
const gliderTex = c => tex(256, 256, x => { x.translate(18, 40); x.scale(2, 2); x.lineWidth = 2.5; x.lineJoin = 'round'; x.strokeStyle = '#2b2622'; x.fillStyle = c; x.beginPath(); x.moveTo(0, 26); x.bezierCurveTo(18, -8, 92, -8, 110, 26); x.bezierCurveTo(90, 12, 20, 12, 0, 26); x.fill(); x.stroke(); x.lineWidth = 1.3; x.beginPath();[[3, 25], [28, 14], [55, 12], [82, 14], [107, 25]].forEach(p => { x.moveTo(...p); x.lineTo(55, 78) }); x.stroke(); x.fillStyle = '#2b2622'; x.beginPath(); x.arc(55, 78, 5, 0, 7); x.fill(); x.lineWidth = 5; x.lineCap = 'round'; x.beginPath(); x.moveTo(55, 82); x.lineTo(52, 95); x.lineTo(66, 100); x.stroke() });
const SH = [[-1, .06], [-.8, .42], [-.56, .86], [-.36, .5], [-.14, .24], [.08, .62], [.3, 1], [.52, .58], [.76, .34], [1, .02]]; // a ridge line, drawn in stars
const nodes = PROJECTS.map((p, i) => { const mk = map => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, fog: false })); s.renderOrder = -5; sky.add(s); return s }; const b = document.createElement('button'); b.type = 'button'; b.className = 'star'; b.innerHTML = `<span>${p.name}</span>`; b.setAttribute('aria-label', `Go to ${p.name}`); b.onclick = () => go(i + 1); $('#trek .stars').append(b); return { s: mk(starTex), g: mk(gliderTex(['#d8442b', '#f2b21c', '#3f7fb5', '#3f8f4f'][i % 4])), b, born: 0, on: false, home: new THREE.Vector3(), p: new THREE.Vector3() } });
const con = new THREE.Group(); sky.add(con); nodes.forEach(n => con.add(n.s, n.g));
const lineG = new THREE.BufferGeometry(); lineG.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N - 1) * 6), 3)); const lines = new THREE.LineSegments(lineG, new THREE.LineBasicMaterial({ color: '#ffe9b8', transparent: true, opacity: .6, depthTest: false, depthWrite: false, fog: false })); lines.renderOrder = -6; lines.frustumCulled = false; con.add(lines);
function layoutStars() { const h = Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect), az = Math.min(.62, h * .76); nodes.forEach((n, i) => { const a = SH[i][0] * az; n.az = a; const e = cam.aspect < 1 ? lerp(.27, .72, SH[i][1]) : lerp(.3, .6, SH[i][1]); n.home.set(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).multiplyScalar(900) }) }
/* hands and poles */
const rig = new THREE.Group(); cam.add(rig);
const pole = s => { const g = new THREE.Group(), L = (c) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, fog: false }); const p = new THREE.Mesh(new THREE.CylinderGeometry(.013, .009, 1.5, 6), L('#e3e1e6')); p.position.y = -.62; const gr = new THREE.Mesh(new THREE.CylinderGeometry(.026, .023, .2, 7), L('#2b2622')); gr.position.y = .1; const gl = new THREE.Group(), gm = L('#b83a26'), gd = L('#8e2a1b'); const pm = new THREE.Mesh(new THREE.BoxGeometry(.088, .125, .075), gm); pm.position.set(0, 0, .038); gl.add(pm); for (let i = 0; i < 4; i++) { const q = new THREE.Mesh(new THREE.CapsuleGeometry(.0165, .062, 3, 7), i % 2 ? gd : gm); q.rotation.z = Math.PI / 2; q.position.set(-s * .004, .048 - i * .032, -.026); gl.add(q) } const th = new THREE.Mesh(new THREE.CapsuleGeometry(.018, .05, 3, 7), gm); th.position.set(-s * .046, .05, .012); th.rotation.set(.5, 0, s * .35); gl.add(th); const cf = new THREE.Mesh(new THREE.CylinderGeometry(.052, .058, .07, 9), L('#2b2622')); cf.rotation.x = 1.12; cf.position.set(0, -.045, .1); gl.add(cf); gl.position.y = .02; const sl = new THREE.Mesh(new THREE.CylinderGeometry(.06, .105, .6, 9), L('#f2b21c')); sl.rotation.x = 1.12; sl.position.set(s * .02, -.165, .4); g.add(p, gr, gl, sl); rig.add(g); return g };
const pl = pole(-1), pr = pole(1);
/* fireflies */
const ff = (() => { const n = small ? 40 : 90, r = rng(8), p = []; for (let i = 0; i < n; i++)p.push((r() - .5) * 26, r() * 4 + .2, -r() * 30 - 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); const o = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: skyU.t, n: skyU.n, px: { value: dpr } }, vertexShader: 'varying float a;uniform float t,n,px;void main(){vec3 p=position;float k=position.x*7.+position.z*3.;p.x+=sin(t*.5+k)*.9;p.y+=sin(t*.8+k*1.7)*.5;a=n*smoothstep(.1,1.,sin(t*1.3+k));vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=px*42./-m.z;gl_Position=projectionMatrix*m;}', fragmentShader: 'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.86,.42,a*smoothstep(.5,.0,r));}' })); o.frustumCulled = false; scene.add(o); return o })();
/* ---------- walking ---------- */
const sec = $('#trek'); let tp = 0, p = 0, act = -2, t0 = 0, visible = true, mx = 0, my = 0, lx = 0, ly = 0, fly = RM ? 1 : 0;
sec.style.height = (N + 2.2) * 100 + 'vh';
const span = () => sec.offsetHeight - innerHeight;
const read = () => { tp = clamp((scrollY - sec.offsetTop) / span()) * (N + 1) };
let tween = 0;
function go(k) { cancelAnimationFrame(tween); const y0 = scrollY, y1 = sec.offsetTop + span() * k / (N + 1), T = RM ? 1 : clamp(Math.abs(y1 - y0) / innerHeight * 700, 700, 1800), s = performance.now(); const f = n => { const u = clamp((n - s) / T), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; scrollTo({ top: lerp(y0, y1, e), behavior: 'instant' }); if (u < 1) tween = requestAnimationFrame(f) }; tween = requestAnimationFrame(f) }
['wheel', 'touchstart'].forEach(e => addEventListener(e, () => cancelAnimationFrame(tween), { passive: true }));
const along = q => { const i = Math.floor(clamp(q, 0, N + .9999)), f = q - i, e = f * f * f * (f * (f * 6 - 15) + 10); return lerp(i === 0 ? START : D(i - 1), i === N ? END : D(i), lerp(f, e, .82)) };
const back = d => d < FIRST ? (d - START) / (FIRST - START) : d < D(N - 1) ? 1 + (d - FIRST) / GAP : N + (d - D(N - 1)) / (END - D(N - 1));
const PACE = 2.9; let pos = START, vel = 0, hop = 0, goal = -1;   // metres, metres per second
const card = $('#trek .card'), wayT = $('#trek .way span'); $('#trek .way button').onclick = () => { hurry = true };
let hurry = false;
/* footsteps on gravel, only when sound is switched on */
let ac = null, buf, loud = false; const snd = $('#trek .snd');
snd.onclick = () => { loud = !loud; snd.setAttribute('aria-pressed', loud); if (loud && !ac) { ac = new (window.AudioContext || webkitAudioContext)(); buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const a = buf.getChannelData(0); for (let i = 0; i < a.length; i++)a[i] = Math.random() * 2 - 1; const w = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); w.buffer = buf; w.loop = true; f.type = 'bandpass'; f.frequency.value = 320; f.Q.value = .5; g.gain.value = .02; l.frequency.value = .11; lg.gain.value = .011; l.connect(lg).connect(g.gain); w.connect(f).connect(g).connect(ac.destination); w.start(); l.start() } if (ac) loud ? ac.resume() : ac.suspend() };
function foot(side) { if (!loud || !ac) return; for (const [at, vol, fr] of [[0, .1, 900], [.07, .07, 1900]]) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = buf; f.type = 'bandpass'; f.frequency.value = fr * (.85 + Math.random() * .3) * (side ? 1.08 : 1); f.Q.value = .8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + .13); s.connect(f).connect(g).connect(ac.destination); s.start(t, Math.random() * 1.5, .16) } }
function ui() {
  const k = Math.round(p), near = Math.abs(p - k) < .16, now = tp < .3 && p < .12 ? -1 : k > N ? N : near && k >= 1 ? k - 1 : -2;
  const places = TRAILS[trail].places; if (now === -2) { const w = clamp(vel < -.15 ? Math.floor(p + .1) : Math.ceil(p - .1), 0, N + 1), m = w === 0 ? 'Back to the start' : w > N ? 'To the viewpoint' : 'Walking to ' + places[w - 1].name; if (wayT.textContent !== m) wayT.textContent = m }
  if (now === act) return; act = now;
  sec.dataset.at = now === -1 ? 'start' : now === N ? 'end' : now >= 0 ? 'stop' : 'walk';
  if (now >= 0 && now < N) { const q = PROJECTS[now], pl = places[now]; card.classList.toggle('flip', side(now) < 0); card.innerHTML = `<div><p class="at">${pl.name}</p><h2>${q.name}</h2><p>${q.text}</p><p class="row"><a class="btn" href="${q.url}" target="_blank" rel="noopener">${q.cta}</a><button class="btn plain next" type="button">${now < N - 1 ? 'Walk on' : 'Look up'}</button></p></div>`; card.querySelector('.next').onclick = () => go(now + 2) }
  document.querySelectorAll('#trek .map button').forEach((b, i) => b.setAttribute('aria-current', i === now ? 'step' : 'false'));
}
function map() { const m = $('#trek .map'); m.innerHTML = ''; TRAILS[trail].places.forEach((q, i) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${q.name}</span>`; b.onclick = () => go(i + 1); m.append(b) }) }
function choose(name, start) { document.querySelectorAll('[data-trail]').forEach(b => b.setAttribute('aria-pressed', b.dataset.trail === name)); try { localStorage.trail = name } catch (e) { } const run = () => { if (name !== trail || !world) build(name); map(); act = -3; ui(); if (start) go(1) }; if (name === trail && world) return run(); stage.classList.add('swap'); setTimeout(() => { run(); stage.classList.remove('swap') }, RM ? 0 : 380) }
document.querySelectorAll('[data-trail]').forEach(b => b.onclick = () => choose(b.dataset.trail, b.classList.contains('pick')));
addEventListener('keydown', e => { if (scrollY > sec.offsetTop + span() + 10 || e.target.closest?.('input,textarea')) return; if (e.key === 'ArrowRight') go(Math.min(N + 1, Math.round(p) + 1)); if (e.key === 'ArrowLeft') go(Math.max(0, Math.round(p) - 1)) });
new MutationObserver(() => { nightT = root.dataset.theme === 'light' ? 0 : 1 }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5 } }, { passive: true });
addEventListener('scroll', read, { passive: true });
function size() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 70 : 58; cam.updateProjectionMatrix(); layoutStars(); if (world) applyTheme(); const q = Math.tan(cam.fov * Math.PI / 360) * 1; rig.userData.x = Math.min(.62, q * cam.aspect * .66); read() }
addEventListener('resize', size); new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) { t0 = performance.now(); requestAnimationFrame(frame) } }).observe(stage);
const V = new THREE.Vector3(); let avg = 16, settle = 0, queued = false, step = 0, lastD = 0, pace = 0;
function frame(now) {
  if (!visible || document.hidden) return; requestAnimationFrame(frame); draw(now)
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) { t0 = performance.now(); requestAnimationFrame(frame) } });
function draw(now, snap) {
  const ms = now - t0, dt = clamp(ms / 1000, 0, .1); t0 = now; if (!snap) { avg = lerp(avg, Math.min(ms, 120), .12); if (++settle > 24 && avg > 30 && dpr > .55 && ms < 400) { dpr = Math.max(.55, dpr * (avg > 60 ? .6 : .8)); renderer.setPixelRatio(dpr); starMat.uniforms.px.value = ff.material.uniforms.px.value = Math.max(dpr, .8); size(); settle = 0; avg = 20 } }
  skyU.t.value += dt; const T = skyU.t.value;
  const want = along(tp), gap = want - pos; if (snap || RM) { pos = want; vel = 0 }
  else if (!hop && (hurry || Math.abs(gap) > GAP * 1.9)) { hurry = false; hop = 1; stage.classList.add('swap'); setTimeout(() => { const g = along(tp); pos = clamp(g - Math.sign(g - pos) * 13, START, END); vel = 0; hop = 0; stage.classList.remove('swap') }, 420) }
  else { const top = PACE * (Math.abs(gap) > GAP * 1.15 ? 1.8 : 1), tv = Math.sign(gap) * Math.min(top, Math.sqrt(2 * .9 * Math.abs(gap))); vel += clamp(tv - vel, -1.6 * dt, 1.6 * dt) ; if (Math.abs(gap) < .04 && Math.abs(vel) < .12) vel = 0; if (fly > .86) pos += vel * dt }
  p = back(pos); if (Math.abs(night - nightT) > .002) { night = snap ? nightT : lerp(night, nightT, 1 - Math.exp(-dt * 3.2)); if (Math.abs(night - nightT) < .004) night = nightT; applyTheme() }
  if (fly < 1) fly = snap ? 1 : Math.min(1, fly + dt / 8); const fe = 1 - Math.pow(1 - fly, 3);
  const d = pos, x = pathX(d), y = (height(x, -d) + height(pathX(d + .7), -d - .7) + height(pathX(d - .7), -d + .7)) / 3; pace = lerp(pace, clamp(Math.abs(vel) / PACE), 1 - Math.exp(-dt * 4)); const ph = d * Math.PI / 1.45, bob = RM ? 0 : pace; if (bob > .3) { const s = Math.floor(ph / Math.PI + .5); if (s !== step) { step = s; foot(s & 1) } }
  const k = Math.round(p), w = k >= 1 && k <= N ? 1 - sm(.015, .26, Math.abs(p - k)) : 0, end = sm(N + .25, N + .95, p);
  const ah = pathX(d + 12) - x; let yaw = -Math.atan2(ah, 12) * .55 * (1 - end); const tall = cam.aspect < 1, open = 1 - sm(0, .7, p); if (w) yaw += -side(k - 1) * (tall ? .74 : .6) * w; yaw += bob * Math.sin(T * .37) * .05; con.rotation.y = yaw * (1 - w * .0) + (w ? w * ((nodes[k - 1].az || 0) + side(k - 1) * (tall ? .02 : .3)) : 0);
  lx = lerp(lx, mx, 1 - Math.exp(-dt * 4)); ly = lerp(ly, my, 1 - Math.exp(-dt * 4));
  const pitch = lerp(.085 + w * .05 + open * (tall ? .16 : .19), cam.aspect < 1 ? .42 : .4, end) + (cam.aspect < 1 ? .02 : 0);
  cam.position.set(x + Math.cos(ph) * .055 * bob, y + lerp(1.72, .7, end) + (Math.abs(Math.sin(ph)) - .5) * .085 * bob + Math.sin(T * 1.1) * .012, -d);
  cam.rotation.set(pitch - bob * .035 + Math.cos(ph * 2) * .0045 * bob - ly * .09 - (1 - fe) * .42, yaw - lx * .16, Math.cos(ph) * .0085 * bob); if (fly < 1) { cam.position.y += (1 - fe) * 46; cam.position.z += (1 - fe) * 36 }
  sky.position.set(cam.position.x, cam.position.y * .55, cam.position.z); ff.position.set(x, y, -d);
  const X = rig.userData.x, hide = end * .9 + (1 - fe) * .9 + (tall ? .17 : open * .05); const sw = Math.cos(ph), up = Math.max(0, Math.sin(ph)), dn = Math.max(0, -Math.sin(ph)); pl.position.set(-X, -.5 - hide + up * .1 * bob, -.98 - sw * .2 * bob); pr.position.set(X, -.5 - hide + dn * .1 * bob, -.98 + sw * .2 * bob); pl.rotation.set(-.28 + sw * .3 * bob, 0, -.1); pr.rotation.set(-.28 - sw * .3 * bob, 0, .1);
  for (const q of peaks) { const z = q.userData.d - d; q.visible = z > -62 && z < 150; if (z > -70 && z < 78) q.userData.load(); else q.userData.unload(); if (q.visible) { q.userData.run(T, night, snap ? 1 : 1 - sm(2, 30, z)); q.userData.play(z > -14 && z < 26 && visible) } }
  let fire = null; for (const L of lands) { const q = L.userData.d - d; L.visible = q > -16 && q < 165; if (!L.visible) continue; for (const f of L.userData.run) f(T, night); if (L.userData.fire && q < 70) fire = fire || L } if (fire) { fire.userData.fire.getWorldPosition(blaze.position); blaze.position.y += 1.3; blaze.intensity = (5 + 1.2 * Math.sin(T * 13) + .8 * Math.sin(T * 7.3)) * (.2 + night) } else blaze.intensity = 0;
  const lp = lineG.attributes.position.array, W = stage.clientWidth, H = stage.clientHeight;
  nodes.forEach((n, i) => {
    if (p > i + .84) n.on = true; n.born = n.on ? (snap ? 1 : Math.min(1, n.born + dt / 1.5)) : 0; const b = 1 - Math.pow(1 - n.born, 4), cur = act === i ? 1 : 0; n.cur = lerp(n.cur || 0, cur, .08);
    n.p.copy(n.home); n.p.x += (1 - b) * 420; n.p.y += (1 - b) * 330; if (night < .5) { n.p.x += Math.sin(T * .35 + i * 2) * 12; n.p.y += Math.sin(T * .6 + i) * 7 }
    const tw = 1 + .1 * Math.sin(T * 2.2 + i * 1.7); n.s.position.copy(n.p); n.s.scale.setScalar((62 + n.cur * 62 + (1 - b) * 40) * tw * (cam.aspect < 1 ? .8 : 1)); n.s.material.opacity = night * Math.min(1, n.born * 3); n.g.position.copy(n.p); n.g.scale.setScalar((62 + n.cur * 34) * (cam.aspect < 1 ? .85 : 1)); n.g.material.opacity = (1 - night) * Math.min(1, n.born * 3); n.s.visible = n.g.visible = n.on;
    if (i) { const a = nodes[i - 1], g = n.on ? sm(.7, 1, n.born) : 0, o = (i - 1) * 6; lp[o] = a.p.x; lp[o + 1] = a.p.y; lp[o + 2] = a.p.z; lp[o + 3] = lerp(a.p.x, n.p.x, g); lp[o + 4] = lerp(a.p.y, n.p.y, g); lp[o + 5] = lerp(a.p.z, n.p.z, g) }
  }); lineG.attributes.position.needsUpdate = true; lines.material.opacity = night * .55;
  cam.updateMatrixWorld(); sky.updateMatrixWorld();
  nodes.forEach((n, i) => { con.localToWorld(V.copy(n.p)).project(cam); const vis = n.born > .6 && V.z < 1 && Math.abs(V.x) < .97 && V.y < .93 && V.y > -.9, show = vis && (act === i || act === N); n.b.style.transform = `translate(${((V.x + 1) / 2 * W).toFixed(1)}px,${((1 - V.y) / 2 * H).toFixed(1)}px)`; n.b.classList.toggle('vis', vis); n.b.classList.toggle('show', show); n.b.tabIndex = vis ? 0 : -1 });
  ui(); renderer.render(scene, cam);
}
let first = 'himachal'; try { if (TRAILS[localStorage.trail]) first = localStorage.trail } catch (e) { }
document.fonts.load('40px Yatra').finally(() => { size(); build(first); document.querySelectorAll('[data-trail]').forEach(b => b.setAttribute('aria-pressed', b.dataset.trail === first)); map(); read(); p = tp; pos = along(tp); t0 = performance.now(); if (p > .2) fly = 1; nodes.forEach((n, i) => { if (p > i + .84) { n.on = true; n.born = 1 } }); draw(t0, p > .2); root.classList.add('ready'); requestAnimationFrame(frame) });
window.__trek = { shot(q, th) { scrollTo({ top: sec.offsetTop + span() * q / (N + 1), behavior: 'instant' }); if (th) root.dataset.theme = th; nightT = root.dataset.theme === 'light' ? 0 : 1; visible = false; tp = q; fly = 1; nodes.forEach(n => { n.on = false; n.born = 0 }); for (let i = 0; i < 45; i++)draw(t0 + 16, true) }, choose };
