// /v3 · "Hero and Mind", the hero (prototype: project files art-style/hero3d/index.html).
// A blueprint: white outlines over a flat blue fill. He stands at his desk; the scroll circles round to his face,
// he pushes up his glasses, a lens catches the light and shatters, and the camera dives through it into the
// navy wormhole that leads into his head. Models live in public/v3 (meshopt; "-mobile" ones are simplified).
//
// shortcut: he stands in an A-pose with a box hand; swap in the rigged character and the Meshy props when they exist.
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const BLUE = 0x0e36f0, NAVY = 0x08123f, WHITE = 0xffffff, ACC = 0xff6b3d;
const cl = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const ease = (t) => t * t * (3 - 2 * t);
const seg = (p, a, b) => cl((p - a) / (b - a));
const lerp = (a, b, t) => a + (b - a) * t;
const v3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export function startHero({ canvas, root, base, onReady, onError }) {
  const $ = (id) => root.querySelector(`[data-v3="${id}"]`);
  const hero = $("hero"), cue = $("cue"), tagline = $("tagline"), locked = $("locked"), welcome = $("welcome"), flash = $("flash"), sceneLbl = $("scene"), track = $("track");
  const words = [...tagline.querySelectorAll(".w")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = matchMedia("(max-width: 767px)").matches || navigator.maxTouchPoints > 1;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: mobile ? "low-power" : "default" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, mobile ? 1 : 1.5));
  const srgb = (t) => ((t.colorSpace = THREE.SRGBColorSpace), t);

  /* ---------- scene A: the desk ---------- */
  const A = new THREE.Scene();
  A.background = new THREE.Color(BLUE);
  const camA = new THREE.PerspectiveCamera(30, 1, 0.01, 100);
  const fillMat = new THREE.MeshBasicMaterial({ color: BLUE, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const lineMat = new THREE.LineBasicMaterial({ color: WHITE });
  const faintMat = new THREE.LineBasicMaterial({ color: WHITE, transparent: true, opacity: 0.35 });
  const outlined = (geo, thr, mat) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(geo, fillMat), new THREE.LineSegments(new THREE.EdgesGeometry(geo, thr || 20), mat || lineMat));
    return g;
  };
  const line = (pts, mat, Kind = THREE.Line) => new Kind(new THREE.BufferGeometry().setFromPoints(pts), mat);
  const box = (w, h, d, x, y, z) => {
    const o = outlined(new THREE.BoxGeometry(w, h, d));
    o.position.set(x, y, z);
    A.add(o);
    return o;
  };
  const FLOOR = -0.952;
  const grid = new THREE.GridHelper(24, mobile ? 48 : 96, WHITE, WHITE);
  grid.material.transparent = true;
  grid.material.opacity = 0.12;
  grid.position.y = FLOOR;
  A.add(grid);
  // the window behind him, a moon in it
  const win = new THREE.Group();
  {
    const w = 1.3, h = 1.0;
    win.add(line([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2]].map((p) => v3(p[0], p[1], 0)), faintMat));
    win.add(line([v3(0, -h / 2), v3(0, h / 2), v3(-w / 2, 0), v3(w / 2, 0)], faintMat, THREE.LineSegments));
    win.add(line(Array.from({ length: 41 }, (_, i) => { const a = (i / 40) * Math.PI * 2; return v3(0.38 + Math.cos(a) * 0.07, 0.28 + Math.sin(a) * 0.07, 0); }), faintMat));
  }
  win.position.set(-1.1, 0.75, -2.6);
  A.add(win);
  // standing desk (he stands in an A-pose until the rig is done)
  const DT = 0.1, DZ = 0.5;
  box(1.8, 0.04, 0.7, 0, DT, DZ);
  box(1.76, 0.9, 0.02, 0, DT - 0.47, DZ + 0.33);
  box(0.04, DT - FLOOR, 0.04, -0.86, (DT + FLOOR) / 2, DZ - 0.3);
  box(0.04, DT - FLOOR, 0.04, 0.86, (DT + FLOOR) / 2, DZ - 0.3);
  // laptop
  const lap = new THREE.Group();
  const lapBase = outlined(new THREE.BoxGeometry(0.36, 0.014, 0.25));
  lapBase.position.set(0, 0.007, 0);
  lap.add(lapBase);
  const lid = new THREE.Group();
  const lidBox = outlined(new THREE.BoxGeometry(0.36, 0.24, 0.01));
  lidBox.position.set(0, 0.12, 0);
  lid.add(lidBox);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.33, 0.21), new THREE.MeshBasicMaterial({ color: 0x6f8bff, transparent: true, opacity: 0.55 }));
  glow.position.set(0, 0.12, -0.0065);
  glow.rotation.y = Math.PI;
  lid.add(glow);
  const code = [];
  for (let i = 0; i < 9; i++) {
    const y = 0.2 - i * 0.019, x0 = -0.14 + (i % 3) * 0.02, x1 = x0 + 0.06 + ((i * 37) % 10) / 100;
    code.push(v3(-x0, y, -0.008), v3(-x1, y, -0.008));
  }
  lid.add(line(code, lineMat, THREE.LineSegments));
  lid.position.set(0, 0.014, 0.125);
  lid.rotation.x = 0.32;
  lap.add(lid);
  lap.position.set(0.02, DT + 0.02, DZ + 0.02);
  A.add(lap);
  // mug and steam
  const mug = outlined(new THREE.CylinderGeometry(0.04, 0.04, 0.1, 20, 1, true), 40);
  mug.position.set(0.5, DT + 0.07, DZ + 0.05);
  A.add(mug);
  const steamMat = faintMat.clone();
  const steam = line(Array.from({ length: 21 }, (_, i) => v3(Math.sin(i * 0.6) * 0.012, i * 0.008, 0)), steamMat);
  steam.position.set(0.5, DT + 0.13, DZ + 0.05);
  A.add(steam);
  // rubber duck
  const duck = new THREE.Group();
  const dBody = outlined(new THREE.SphereGeometry(0.055, 14, 10), 35);
  dBody.scale.set(1.2, 0.85, 1);
  const dHead = outlined(new THREE.SphereGeometry(0.035, 12, 9), 35);
  dHead.position.set(0.03, 0.06, 0);
  const beak = outlined(new THREE.ConeGeometry(0.014, 0.03, 8), 30);
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.07, 0.055, 0);
  duck.add(dBody, dHead, beak);
  duck.position.set(-0.42, DT + 0.05, DZ + 0.08);
  duck.rotation.y = -0.9;
  A.add(duck);
  // lamp
  const lamp = new THREE.Group();
  const part = (geo, x, y, rz) => { const o = outlined(geo, 40); o.position.set(x, y, 0); o.rotation.z = rz; lamp.add(o); };
  part(new THREE.CylinderGeometry(0.07, 0.08, 0.02, 20), 0, 0, 0);
  part(new THREE.CylinderGeometry(0.008, 0.008, 0.38, 6), 0.04, 0.19, -0.22);
  part(new THREE.CylinderGeometry(0.008, 0.008, 0.3, 6), -0.04, 0.44, 1.1);
  part(new THREE.ConeGeometry(0.08, 0.13, 20, 1, true), -0.19, 0.47, 0.9);
  lamp.position.set(0.72, DT + 0.02, DZ - 0.1);
  A.add(lamp);

  /* ---------- the character ---------- */
  const man = new THREE.Group();
  A.add(man);
  const OUT = { value: 0.004 };
  const glasses = new THREE.Group(), lensFill = [], H = v3(0, 0.76, 0), EYE = v3(0, 0.78, 0.12), GL = v3(0.04, 0.78, 0.14);
  const hand = new THREE.Group(), shards = [];
  let glint = null, handY0 = 0;

  function buildMan(g) {
    man.add(new THREE.Mesh(g, fillMat));
    // outline: an inverted hull pushed out along the normal; its width follows the camera distance
    const hullMat = new THREE.MeshBasicMaterial({ color: WHITE, side: THREE.BackSide });
    hullMat.onBeforeCompile = (s) => {
      s.uniforms.uOut = OUT;
      s.vertexShader = "uniform float uOut;\n" + s.vertexShader.replace("#include <begin_vertex>", "vec3 transformed = position + normal * uOut;");
    };
    man.add(new THREE.Mesh(g, hullMat));
    man.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 72), new THREE.LineBasicMaterial({ color: WHITE, transparent: true, opacity: 0.4 })));
    // find the face to fit the glasses to
    const p = g.attributes.position.array;
    let zf = -1, hx0 = 1, hx1 = -1;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], y = p[i + 1], z = p[i + 2];
      if (y > 0.74 && y < 0.82) { if (Math.abs(x) < 0.1 && z > zf) zf = z; if (x < hx0) hx0 = x; if (x > hx1) hx1 = x; }
    }
    const cx = (hx0 + hx1) / 2, ey = 0.775;
    H.set(cx, 0.77, 0);
    EYE.set(cx, ey, zf);
    return { cx, ey, z: zf - 0.014, hw: hx1 - hx0 };
  }

  function buildHand(bx, by, bz) {
    const p = (geo, x, y, z, rz = 0, rx = 0) => { const o = outlined(geo, 35); o.position.set(x - bx, y - by, z - bz); o.rotation.z = rz; o.rotation.x = rx; hand.add(o); };
    p(new THREE.CylinderGeometry(0.0072, 0.0082, 0.075, 8), bx + 0.004, by - 0.036, bz + 0.008, 0.12);
    p(new THREE.BoxGeometry(0.062, 0.072, 0.046), bx + 0.018, by - 0.104, bz + 0.016, 0.14);
    p(new THREE.CylinderGeometry(0.0085, 0.0095, 0.05, 8), bx - 0.016, by - 0.098, bz + 0.036, -0.7);
    for (let i = 0; i < 3; i++) p(new THREE.CylinderGeometry(0.0078, 0.0078, 0.028, 8), bx + 0.012 + i * 0.014, by - 0.07, bz + 0.04, 0, Math.PI / 2);
    p(new THREE.CylinderGeometry(0.027, 0.034, 0.42, 10), bx + 0.07, by - 0.33, bz + 0.03, 0.32);
    hand.position.set(bx, by, bz);
    handY0 = by;
    hand.visible = false;
    man.add(hand);
  }

  function buildShards(lw, lh, gap, cx, ey, z) {
    const mat = new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0.9, side: THREE.DoubleSide });
    const C = mobile ? 3 : 4, R = mobile ? 2 : 3;
    for (const sd of [-1, 1]) {
      const ox = cx + sd * (gap / 2 + lw / 2), pts = [];
      for (let r = 0; r <= R; r++) {
        pts.push([]);
        for (let c = 0; c <= C; c++) {
          const jx = c > 0 && c < C ? (Math.random() - 0.5) * 0.6 : 0, jy = r > 0 && r < R ? (Math.random() - 0.5) * 0.6 : 0;
          pts[r].push([(-0.5 + (c + jx) / C) * lw * 0.96, (-0.5 + (r + jy) / R) * lh * 0.92]);
        }
      }
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const q = [pts[r][c], pts[r][c + 1], pts[r + 1][c + 1], pts[r + 1][c]];
        const tris = Math.random() < 0.5 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]];
        for (const t of tris) {
          const mx = (t[0][0] + t[1][0] + t[2][0]) / 3, my = (t[0][1] + t[1][1] + t[2][1]) / 3;
          const g = new THREE.BufferGeometry().setFromPoints(t.map((p) => v3(p[0] - mx, p[1] - my, 0)));
          g.setIndex([0, 1, 2]);
          const m = new THREE.Group();
          m.add(new THREE.Mesh(g, mat), line(t.map((p) => v3(p[0] - mx, p[1] - my, 0.0005)), lineMat, THREE.LineLoop));
          m.userData = { o: v3(ox + mx, ey + my, z + 0.002), s: v3(Math.random() - 0.5, Math.random() - 0.5, Math.random() * 0.5), ax: v3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize(), sp: 2 + Math.random() * 6, d: 0.7 + Math.random() * 0.8 };
          m.visible = false;
          A.add(m);
          shards.push(m);
        }
      }
    }
  }

  // the wayfarers: front at +z, lenses centred at x = ±0.47, 0.72 wide, 0.52 tall (model units)
  function buildGlasses({ cx, ey, z, hw }, gls) {
    const sc = (hw * 0.9) / 1.86, lw = 0.72 * sc, lh = 0.5 * sc, gap = (0.94 - 0.72) * sc;
    const gg = new THREE.Group();
    gg.add(new THREE.Mesh(gls, fillMat), new THREE.LineSegments(new THREE.EdgesGeometry(gls, 28), lineMat));
    gg.scale.setScalar(sc);
    gg.position.set(0, 0, -0.9 * sc);
    glasses.add(gg);
    for (const s of [-1, 1]) {
      const f = new THREE.Mesh(new THREE.PlaneGeometry(lw * 0.86, lh * 0.82), new THREE.MeshBasicMaterial({ color: WHITE, transparent: true, opacity: 0 }));
      f.position.set(s * (gap / 2 + lw / 2), 0, 0.06 * sc);
      glasses.add(f);
      lensFill.push(f);
    }
    z += 0.012;
    glasses.position.set(cx, ey, z);
    man.add(glasses);
    GL.set(cx + (gap / 2 + lw / 2) + lw * 0.18, ey + lh * 0.18, z + 0.01);
    buildHand(cx, ey + lh * 0.22, z);
    buildShards(lw, lh, gap, cx, ey, z);
    // the glint: a four-point star, drawn once
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const o = c.getContext("2d");
    o.translate(128, 128);
    o.fillStyle = "#FF6B3D";
    o.beginPath();
    [[0, -120], [16, -16], [120, 0], [16, 16], [0, 120], [-16, 16], [-120, 0], [-16, -16]].forEach(([x, y], i) => (i ? o.lineTo(x, y) : o.moveTo(x, y)));
    o.closePath();
    o.fill();
    o.strokeStyle = "#fff";
    o.lineWidth = 5;
    for (const [dx, dy] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { o.beginPath(); o.moveTo(dx * 34, dy * 34); o.lineTo(dx * 60, dy * 60); o.stroke(); }
    glint = new THREE.Sprite(new THREE.SpriteMaterial({ map: srgb(new THREE.CanvasTexture(c)), transparent: true, depthTest: false, opacity: 0 }));
    glint.position.copy(GL);
    glint.scale.set(0.0001, 0.0001, 1);
    glint.renderOrder = 10;
    A.add(glint);
  }

  /* ---------- scene B: the wormhole ---------- */
  const B = new THREE.Scene();
  B.background = new THREE.Color(NAVY);
  const camB = new THREE.PerspectiveCamera(70, 1, 0.1, 600);
  const dotTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const o = c.getContext("2d"), g = o.createRadialGradient(32, 32, 0, 32, 32, 30);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.45, "rgba(255,255,255,.9)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    o.fillStyle = g;
    o.fillRect(0, 0, 64, 64);
    return srgb(new THREE.CanvasTexture(c));
  })();
  const DENSITY = mobile ? 0.4 : 1; // phones: fewer particles
  const LAYERS = [{ r0: 1.2, r1: 6, n: 2600, size: 0.09, k: 1 }, { r0: 3, r1: 14, n: 2400, size: 0.16, k: 0.55 }, { r0: 8, r1: 30, n: 2000, size: 0.3, k: 0.25 }];
  const DEPTH = 320, accent = new THREE.Color(ACC);
  const layerObjs = LAYERS.map((L) => {
    const n = Math.round(L.n * DENSITY), pos = new Float32Array(n * 3), col = new Float32Array(n * 3).fill(1);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, rr = L.r0 + Math.random() * (L.r1 - L.r0);
      pos.set([Math.cos(a) * rr, Math.sin(a) * rr * 0.7, -Math.random() * DEPTH], i * 3);
      if (Math.random() < 0.035) accent.toArray(col, i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ size: L.size, map: dotTex, vertexColors: true, transparent: true, depthWrite: false }));
    B.add(m);
    return m;
  });

  /* ---------- the scroll timeline ---------- */
  let mx = 0, my = 0, smx = 0, smy = 0;
  const onPointer = (e) => { mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1; };
  if (!reduce) addEventListener("pointermove", onPointer);
  const trackEnd = () => track.offsetTop + track.offsetHeight - innerHeight;
  const progress = () => cl((scrollY - track.offsetTop) / Math.max(1, track.offsetHeight - innerHeight));
  const setLbl = (t) => { if (sceneLbl.textContent !== t) sceneLbl.textContent = t; };
  // camera keys: progress, orbit angle, radius, camera height, look-at point
  const keys = (portrait) => [
    [0, 0.53, portrait ? 4.4 : 3.47, 0.75, portrait ? v3(0.08, 0.62, 0.25) : v3(-0.52, 0.28, 0.25)],
    [0.08, 0.53, portrait ? 4.4 : 3.47, 0.75, portrait ? v3(0.08, 0.62, 0.25) : v3(-0.52, 0.28, 0.25)],
    [0.24, 3.62, portrait ? 2.3 : 1.75, 1.0, portrait ? v3(0, 0.5, 0.45) : v3(0.85, 0.32, 0.5)],
    [0.36, 3.78, portrait ? 2.2 : 1.62, 0.98, portrait ? v3(0, 0.5, 0.45) : v3(0.85, 0.32, 0.5)],
    [0.5, 6.283, portrait ? 0.95 : 0.6, H.y + 0.01, v3(H.x, H.y, 0)],
  ];
  const camPos = v3(), camTgt = v3(), shotPos = v3(), lensTgt = v3();
  let raf = 0;
  function frame(time) {
    raf = requestAnimationFrame(frame);
    if (scrollY > trackEnd() + innerHeight) return; // the page below covers the canvas: nothing to draw
    const p = progress(), portrait = innerHeight > innerWidth, K = keys(portrait);
    smx += (mx - smx) * 0.05;
    smy += (my - smy) * 0.05;
    let i = 0;
    while (i < K.length - 2 && p > K[i + 1][0]) i++;
    const k0 = K[i], k1 = K[i + 1], t = ease(seg(p, k0[0], k1[0]));
    const ang = lerp(k0[1], k1[1], t), r = lerp(k0[2], k1[2], t), cy = lerp(k0[3], k1[3], t);
    camPos.set(Math.sin(ang) * r, cy, Math.cos(ang) * r);
    camTgt.copy(k0[4]).lerp(k1[4], t);
    // the close-up holds and pushes in a touch, then dives into the right lens
    const hold = seg(p, 0.5, 0.62), dive = ease(seg(p, 0.64, 0.77));
    if (p > 0.5) camPos.z -= hold * 0.08;
    if (dive > 0) {
      shotPos.set(GL.x, GL.y, GL.z + 0.035);
      camPos.lerp(shotPos, dive);
      camTgt.lerp(lensTgt.set(GL.x, GL.y, GL.z - 1), dive);
    }
    const sway = (p < 0.5 ? 0.06 : 0.01) * (1 - dive);
    camA.position.set(camPos.x + smx * sway, camPos.y - smy * sway * 0.5, camPos.z);
    camA.lookAt(camTgt);
    OUT.value = Math.min(0.004, Math.max(0.0009, camA.position.distanceTo(H) * 0.0016));
    // his hand is already on the glasses when the close-up arrives; he pushes them up
    hand.visible = p > 0.43;
    const push = ease(seg(p, 0.52, 0.56)) * 0.007;
    glasses.position.y = EYE.y + push;
    hand.position.y = handY0 + push;
    // the shine, then the shatter: shards fly at the camera as it dives, near ones fast, far ones slow
    const sh = seg(p, 0.56, 0.6), broken = p >= 0.62;
    for (const f of lensFill) f.material.opacity = broken ? 0 : ease(sh);
    if (glint) {
      const gs = sh <= 0 || broken ? 0 : 0.015 + ease(sh) * 0.05 + seg(p, 0.6, 0.62) * 0.04;
      glint.position.set(GL.x, GL.y + push, GL.z + 0.01);
      glint.scale.set(gs, gs, 1);
      glint.material.opacity = gs > 0 ? 1 : 0;
      glint.material.rotation = sh * 0.8;
    }
    const st = seg(p, 0.62, 0.78);
    for (const m of shards) {
      const u = m.userData;
      m.visible = broken && st < 1;
      if (!m.visible) continue;
      const e = Math.pow(st, 1.3) * u.d;
      m.position.set(u.o.x + u.s.x * e * 0.35, u.o.y + push + u.s.y * e * 0.3, u.o.z + e * 0.75 + u.s.z * e * 0.2);
      m.rotation.set(u.ax.x * st * u.sp, u.ax.y * st * u.sp, u.ax.z * st * u.sp);
    }
    if (!reduce) {
      glow.material.opacity = 0.5 + Math.sin(time * 0.013) * 0.04 + Math.sin(time * 0.031) * 0.03;
      steam.position.y = DT + 0.13 + ((time * 0.00003) % 0.02);
      steamMat.opacity = 0.3 + 0.15 * Math.sin(time * 0.002);
    }
    // the text over it
    const hv = 1 - seg(p, 0.06, 0.14);
    hero.style.opacity = hv;
    hero.style.transform = `translateY(${-(1 - hv) * 30}px)`;
    cue.style.opacity = 1 - seg(p, 0, 0.04);
    tagline.style.opacity = seg(p, 0.22, 0.25) * (1 - seg(p, 0.37, 0.41));
    words.forEach((w, j) => {
      const o = seg(p, 0.235 + j * 0.009, 0.255 + j * 0.009);
      w.style.opacity = o;
      w.style.transform = `translateY(${((1 - o) * 0.3).toFixed(3)}em)`;
    });
    locked.style.opacity = seg(p, 0.58, 0.6) * (1 - seg(p, 0.63, 0.66));
    const f1 = Math.max(0, 1 - Math.abs(p - 0.61) / 0.012) * 0.8, f2 = Math.max(0, 1 - Math.abs(p - 0.775) / 0.018);
    flash.style.opacity = reduce ? 0 : Math.max(f1, f2);
    // through the lens: the wormhole
    if (p >= 0.775) {
      const k = seg(p, 0.775, 0.97), open = ease(seg(p, 0.775, 0.82)), Z = 4 - ease(k) * (DEPTH - 60);
      camB.position.set(Math.sin(k * 4) * 0.3, Math.cos(k * 3) * 0.2, Z);
      camB.rotation.set(0, 0, k * 0.25);
      layerObjs.forEach((m, i) => { m.position.z = (Z - 4) * (1 - LAYERS[i].k); m.scale.set(0.2 + 0.8 * open, 0.2 + 0.8 * open, 1); });
      welcome.style.opacity = seg(p, 0.9, 0.95);
      setLbl(p > 0.9 ? "03 · Inside my head" : "03 · Through the lens");
      renderer.render(B, camB);
    } else {
      welcome.style.opacity = 0;
      setLbl(p < 0.2 ? "01 · Thinking" : p < 0.42 ? "01 · What I do" : p < 0.62 ? "02 · Locked in" : "02 · Shatter");
      renderer.render(A, camA);
    }
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    camA.aspect = camB.aspect = w / h;
    camA.fov = h > w ? 42 : 30;
    camA.updateProjectionMatrix();
    camB.updateProjectionMatrix();
  }
  addEventListener("resize", resize);
  resize();

  // the first mesh of a GLB as plain float positions, its node transform (meshopt's dequantisation) baked in
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const suffix = mobile ? "-mobile" : "";
  const load = (name) => loader.loadAsync(`${base}/${name}${suffix}.glb`).then((gltf) => {
    let mesh;
    gltf.scene.updateMatrixWorld(true);
    gltf.scene.traverse((o) => { if (!mesh && o.isMesh) mesh = o; });
    const src = mesh.geometry.attributes.position, pos = new Float32Array(src.count * 3);
    for (let i = 0; i < src.count; i++) pos.set([src.getX(i), src.getY(i), src.getZ(i)], i * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setIndex(mesh.geometry.index);
    g.applyMatrix4(mesh.matrixWorld);
    g.computeVertexNormals();
    return g;
  });
  let stopped = false;
  Promise.all([load("man"), load("glasses")])
    .then(([m, gls]) => {
      if (stopped) return;
      buildGlasses(buildMan(m), gls);
      onReady?.();
      raf = requestAnimationFrame(frame);
    })
    .catch((e) => { console.error("v3 model", e); onError?.(); });

  return () => {
    stopped = true;
    cancelAnimationFrame(raf);
    removeEventListener("resize", resize);
    removeEventListener("pointermove", onPointer);
    renderer.dispose();
  };
}
