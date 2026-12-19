/* TREE3D:START */
/* ==========================================
   3D 旋轉字元聖誕樹（由 pygame 版本移植）
   - 在 3D 空間產生針葉、彩球、燈、禮物等點雲
   - 每一格用 z-buffer 取最前面的點，再依亮度選字元
   - 全部以「設計座標 900x1000」計算，與實際顯示大小無關
   ========================================== */
function createTree3D(stage, hooks = {}) {
  const TAU = Math.PI * 2;
  const DW = 900, DH = 1000;                 // 設計座標
  const F = 1560, D = 4.6, CX = DW / 2, CY = 500, LOOKY = 1.0, TILT = 0.14;
  const CT = Math.cos(TILT), ST = Math.sin(TILT);
  const Y0 = 0.32, Y1 = 1.88;                // 樹身起點與終點高度
  const RAMP = " .,:;=+*%#@";
  const NR = RAMP.length;
  const T0 = 0.3, T1 = 7.0;                  // 樹長出來的開始與結束秒數
  const FONT = "'DM Mono', Consolas, Menlo, 'DejaVu Sans Mono', monospace";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

  const LV = [-0.5, 0.6, 0.62];
  const LM = Math.hypot(LV[0], LV[1], LV[2]);
  const LX = LV[0] / LM, LY = LV[1] / LM, LZ = LV[2] / LM;

  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  const env = (f) => 0.04 + 0.62 * (1 - clamp(f));

  /* ---------- 產生場景（只做一次） ---------- */
  function generateScene() {
    const R = makeRng(1225);
    const OBJ = { ground: [], trunk: [], needles: [], snow: [], garland: [], balls: [], gifts: [] };
    const TIPS = [];
    const add = (o, x, y, z, nx, ny, nz, c) => OBJ[o].push([x, y, z, nx, ny, nz, c[0], c[1], c[2]]);

    // 地面
    for (let i = 0; i < 7000; i++) {
      const a = R() * TAU, d = Math.sqrt(R()) * 1.05;
      add("ground", d * Math.cos(a), 0, d * Math.sin(a), 0, 1, 0, [170, 178, 205]);
    }

    // 樹幹
    for (let i = 0; i < 1500; i++) {
      const h = R() * 0.6, a = R() * TAU;
      const b = 0.75 + 0.25 * Math.sin(h * 90 + a * 3);
      add("trunk", 0.085 * Math.cos(a), h, 0.085 * Math.sin(a), Math.cos(a), 0, Math.sin(a), [107 * b, 66 * b, 36 * b]);
    }

    // 針葉
    for (let t = 0; t < 22; t++) {
      const f = t / 22;
      const y = Y0 + f * (Y1 - Y0);
      const rad = env(f);
      const nb = Math.floor(7 + 11 * (1 - f));
      for (let b = 0; b < nb; b++) {
        const a = (b / nb) * TAU + t * 0.618 * TAU + R() * 0.3;
        const per = Math.floor(150 * rad + 40);
        for (let k = 0; k < per; k++) {
          const s = Math.pow(R(), 0.6);
          const spread = (0.035 + 0.11 * s) * rad;
          const aa = a + ((R() - 0.5) * spread * 3) / (s * rad + 0.05);
          const r = s * rad + (R() - 0.5) * spread;
          const yy = y - 0.22 * s * s * rad + (R() - 0.5) * spread * 0.8;
          const nx = Math.cos(aa), nz = Math.sin(aa);
          const up = 0.35 + 0.65 * s;
          const tone = 0.75 + R() * 0.35;
          const col = [(45 + R() * 35) * tone, (150 + R() * 75) * tone, (70 + R() * 35) * tone];
          const px = r * nx, pz = r * nz;
          add("needles", px, yy, pz, nx * 0.8, up, nz * 0.8, col);
          if (s > 0.78 && R() < 0.045) TIPS.push([px, yy, pz, nx * 0.8, up, nz * 0.8]);
        }
      }
    }

    // 枝尖積雪（只留約三分之一，讓雪稀疏均勻）
    TIPS.sort((p, q) => {
      const a = Math.round(p[1] * 100), b = Math.round(q[1] * 100);
      return a - b || Math.atan2(p[2], p[0]) - Math.atan2(q[2], q[0]);
    });
    const keep = Math.max(1, Math.floor(TIPS.length / 3));
    const step = Math.max(1, Math.floor(TIPS.length / keep));
    for (let i = 0; i < TIPS.length; i += step) {
      const p = TIPS[i];
      add("snow", p[0], p[1] + 0.012, p[2], p[3] * 0.3, 1.0, p[5] * 0.3, [235, 240, 255]);
    }

    // 金色彩帶
    for (let u = 0; u < 1; u += 0.0004) {
      const y = 1.75 - u * 1.4 - 0.05 * Math.abs(Math.sin(u * 40));
      const f = (y - Y0) / (Y1 - Y0);
      const a = u * 3.6 * TAU;
      const r = env(f) * 0.92 + 0.02;
      for (let k = 0; k < 2; k++) {
        const rr = r + (R() - 0.5) * 0.02;
        add("garland", rr * Math.cos(a), y + (R() - 0.5) * 0.015, rr * Math.sin(a), Math.cos(a), 0.3, Math.sin(a), [255, 200, 70]);
      }
    }

    // 彩球：黃金角螺旋分布，紅/金/銀不會擠在一起
    const BALLC = [[220, 30, 40], [255, 195, 60], [205, 210, 225]];
    const N_BALLS = 48, GOLDEN = 0.6180339887 * TAU;
    for (let i = 0; i < N_BALLS; i++) {
      const f = 0.06 + ((i + 0.5) / N_BALLS) * 0.82;
      const y = Y0 + f * (Y1 - Y0) - 0.04;
      const a = i * GOLDEN + 0.7;
      const r = env(f) * 0.9;
      const br = 0.055 + (i % 5) * 0.005;
      const cx = r * Math.cos(a), cz = r * Math.sin(a);
      const c = BALLC[i % 3];
      for (let k = 0; k < 420; k++) {
        const u = R() * 2 - 1, v = R() * TAU;
        const s = Math.sqrt(Math.max(0, 1 - u * u));
        const nx = s * Math.cos(v), ny = u, nz = s * Math.sin(v);
        add("balls", cx + nx * br, y + ny * br, cz + nz * br, nx, ny, nz, c);
      }
    }

    // 燈
    const lightsArr = [];
    for (let i = 0; i < 170; i++) {
      const f = R() * 0.95;
      const y = Y0 + f * (Y1 - Y0) - 0.03;
      const a = R() * TAU;
      const r = env(f) * 0.95 + 0.01;
      const col = R() < 0.75 ? [255, 225, 140] : [255, 250, 230];
      lightsArr.push(r * Math.cos(a), y, r * Math.sin(a), col[0], col[1], col[2], R() * TAU);
    }

    // 禮物
    const GIFTC = [[200, 30, 40], [40, 80, 200], [230, 180, 50], [235, 235, 240], [40, 150, 70], [200, 30, 40]];
    const RIB = [[255, 215, 90], [255, 255, 255], [200, 30, 40], [200, 30, 40], [255, 215, 90], [40, 150, 70]];
    GIFTC.forEach((c, i) => {
      const a = (i / 6) * TAU + 0.3;
      const d = 0.5 + (i % 2) * 0.2;
      const cx = d * Math.cos(a), cz = d * Math.sin(a);
      const sx = 0.2 + (i % 3) * 0.05, sy = 0.16 + (i % 2) * 0.08, sz = 0.2;
      for (let k = 0; k < 2600; k++) {
        const f = Math.floor(R() * 5);
        const u = R() - 0.5, v = R() - 0.5;
        let x, y, z, nx, ny, nz;
        if (f < 2) { x = f ? 0.5 : -0.5; y = u + 0.5; z = v; nx = f ? 1 : -1; ny = 0; nz = 0; }
        else if (f === 2) { y = 1.0; x = u; z = v; nx = 0; ny = 1; nz = 0; }
        else { z = f - 3 ? 0.5 : -0.5; x = u; y = v + 0.5; nx = 0; ny = 0; nz = f - 3 ? 1 : -1; }
        const rib = Math.abs(x) < 0.08 || Math.abs(z) < 0.08;
        add("gifts", cx + x * sx, y * sy, cz + z * sz, nx, ny, nz, rib ? RIB[i] : c);
      }
    });

    // 排序（由下往上、地面由中心往外），這樣「長出來」的動畫才會有順序
    const out = {};
    for (const k in OBJ) {
      const keyed = OBJ[k].map((q) => [k === "ground" ? Math.hypot(q[0], q[2]) : q[1] + (R() - 0.5) * 0.03, q]);
      keyed.sort((a, b) => a[0] - b[0]);
      const arr = new Float32Array(keyed.length * 9);
      keyed.forEach(([, q], i) => { for (let j = 0; j < 9; j++) arr[i * 9 + j] = q[j]; });
      out[k] = arr;
    }
    out.lights = new Float32Array(lightsArr);

    const fl = makeRng(5);
    const flakes = new Float32Array(180 * 4);
    for (let i = 0; i < flakes.length; i++) flakes[i] = fl();
    out.flakes = flakes;
    return out;
  }

  /* ---------- 長出來的順序與時間 ---------- */
  const SECTION_ORDER = ["ground", "trunk", "needles", "snow", "garland", "balls", "lights", "gifts", "star"];
  const SECTION_WEIGHTS = { ground: 240, trunk: 110, needles: 420, snow: 95, garland: 180, balls: 120, lights: 100, gifts: 130, star: 150 };
  const TOTAL_W = SECTION_ORDER.reduce((s, k) => s + SECTION_WEIGHTS[k], 0);
  const SECTION_RANGE = {};
  (() => {
    let cum = 0;
    SECTION_ORDER.forEach((k) => {
      SECTION_RANGE[k] = [cum / TOTAL_W, (cum + SECTION_WEIGHTS[k]) / TOTAL_W];
      cum += SECTION_WEIGHTS[k];
    });
  })();
  function progress(name, t) {
    if (t < T0) return 0;
    const u = clamp((t - T0) / (T1 - T0));
    const [a, b] = SECTION_RANGE[name];
    if (u <= a) return 0;
    if (u >= b) return 1;
    return (u - a) / (b - a);
  }

  /* ---------- 畫布與尺寸 ---------- */
  const canvas = document.createElement("canvas");
  canvas.style.display = "block";
  canvas.style.position = "relative";
  canvas.style.zIndex = "2";
  stage.insertBefore(canvas, stage.firstChild);
  const ctx = canvas.getContext("2d");

  let dpr = 1, k = 1, cols = 80, rows = 60, cellW = 11, cellH = 16, fontPx = 15;
  let zb, lum, cr, cg, cb, kind, backdrop;

  function resize() {
    const rect = stage.getBoundingClientRect();
    const cssW = Math.max(260, Math.round(rect.width || 440));
    const cssH = Math.round((cssW * DH) / DW);
    dpr = Math.min(2, (typeof window !== "undefined" && window.devicePixelRatio) || 1);
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    k = cssW / DW;
    cols = Math.max(54, Math.min(96, Math.round(cssW / 5.6)));   // 每格約 5.6px 以上，手機版格數較少
    cellW = DW / cols;
    cellH = cellW * 1.45;
    rows = Math.ceil(DH / cellH);
    fontPx = cellH * 0.92;
    const n = cols * rows;
    zb = new Float32Array(n); lum = new Float32Array(n);
    cr = new Float32Array(n); cg = new Float32Array(n); cb = new Float32Array(n);
    kind = new Uint8Array(n);
    backdrop = ctx.createRadialGradient(DW / 2, 520, 40, DW / 2, 520, 520);
    backdrop.addColorStop(0, "rgba(3,12,9,0.72)");
    backdrop.addColorStop(0.65, "rgba(3,12,9,0.45)");
    backdrop.addColorStop(1, "rgba(3,12,9,0)");
  }

  const colorCache = new Map();
  function rgbStr(r, g, b) {
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    let s = colorCache.get(key);
    if (!s) {
      s = `rgb(${(r >> 3) << 3},${(g >> 3) << 3},${(b >> 3) << 3})`;
      colorCache.set(key, s);
    }
    return s;
  }

  let SCENE = null;
  const reduceMotion = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const M_SOLID = 0, M_BALLS = 1, M_GARLAND = 2, M_GROUND = 3;

  /* ---------- 繪製一張畫面 ---------- */
  function render(t) {
    ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
    ctx.clearRect(0, 0, DW, DH);
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, DW, DH);
    zb.fill(-1e9);
    kind.fill(0);

    const ang = ((reduceMotion ? 300 : t * 17 + 300) % 360) * Math.PI / 180;
    const ca = Math.cos(ang), sa = Math.sin(ang);

    function plotArr(arr, count, mode) {
      for (let i = 0; i < count; i++) {
        const o = i * 9;
        const x = arr[o], y = arr[o + 1], z = arr[o + 2];
        const Xr = x * ca + z * sa, Zr = -x * sa + z * ca, Y = y - LOOKY;
        const Y2 = Y * CT - Zr * ST, Z2 = Y * ST + Zr * CT;
        const s = F / (D - Z2);
        const c = Math.floor((CX + Xr * s) / cellW), r = Math.floor((CY - Y2 * s) / cellH);
        if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
        const idx = r * cols + c;
        if (Z2 <= zb[idx]) continue;
        const nx = arr[o + 3], ny = arr[o + 4], nz = arr[o + 5];
        const Xn = nx * ca + nz * sa, Zn = -nx * sa + nz * ca;
        const ny2 = ny * CT - Zn * ST, nz2 = ny * ST + Zn * CT;
        const dot = Xn * LX + ny2 * LY + nz2 * LZ;
        let l;
        if (mode === M_BALLS) {
          const sp = Math.max(0, dot);
          l = 0.25 + 0.6 * sp + (sp > 0.93 ? 0.6 : 0);
        } else {
          const m = Math.hypot(Xn, ny2, nz2) || 1;
          l = 0.28 + 0.72 * Math.max(0, dot / m);
          if (mode === M_GARLAND) l = Math.min(1, l + 0.25 + 0.2 * Math.sin(t * 4 + i * 0.05));
        }
        zb[idx] = Z2; lum[idx] = l;
        cr[idx] = arr[o + 6]; cg[idx] = arr[o + 7]; cb[idx] = arr[o + 8];
        kind[idx] = mode === M_GROUND ? 5 : 1;
      }
    }

    const parts = [["ground", M_GROUND], ["trunk", M_SOLID], ["needles", M_SOLID], ["snow", M_SOLID], ["garland", M_GARLAND], ["balls", M_BALLS], ["gifts", M_SOLID]];
    for (const [name, mode] of parts) {
      const arr = SCENE[name];
      plotArr(arr, Math.floor((arr.length / 9) * progress(name, t)), mode);
    }

    // 燈（閃爍）
    const L = SCENE.lights;
    const lit = Math.floor(170 * progress("lights", t));
    for (let i = 0; i < lit; i++) {
      const o = i * 7;
      const x = L[o], y = L[o + 1], z = L[o + 2];
      const Xr = x * ca + z * sa, Zr = -x * sa + z * ca, Y = y - LOOKY;
      const Y2 = Y * CT - Zr * ST, Z2 = Y * ST + Zr * CT;
      const s = F / (D - Z2);
      const c = Math.floor((CX + Xr * s) / cellW), r = Math.floor((CY - Y2 * s) / cellH);
      if (c < 0 || c >= cols || r < 0 || r >= rows) continue;
      const idx = r * cols + c;
      if (Z2 + 0.02 <= zb[idx]) continue;
      zb[idx] = Z2 + 0.02;
      lum[idx] = 0.55 + 0.45 * Math.sin(t * 5 + L[o + 6]);
      cr[idx] = L[o + 3]; cg[idx] = L[o + 4]; cb[idx] = L[o + 5];
      kind[idx] = 3;
    }

    // 文字
    ctx.font = `${fontPx}px ${FONT}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let lastStyle = "";
    for (let i = 0; i < cols * rows; i++) {
      const kd = kind[i];
      if (kd === 0) continue;
      const l = lum[i];
      let ch, b;
      if (kd === 3) { ch = l > 0.7 ? "@" : "o"; b = 0.6 + 0.6 * l; }
      else if (kd === 5) { ch = RAMP[Math.min(NR - 1, 3 + Math.floor(l * 5))]; b = 0.65 + 0.45 * l; }
      else { ch = RAMP[Math.min(NR - 1, 2 + Math.floor(l * 9))]; b = 0.5 + 0.8 * l; }
      const style = rgbStr(Math.min(255, (cr[i] * b) | 0), Math.min(255, (cg[i] * b) | 0), Math.min(255, (cb[i] * b) | 0));
      if (style !== lastStyle) { ctx.fillStyle = style; lastStyle = style; }
      const c = i % cols, r = (i / cols) | 0;
      ctx.fillText(ch, c * cellW + cellW / 2, r * cellH + cellH / 2);
    }

    // 樹頂星星
    const ps = progress("star", t);
    if (ps > 0) {
      const Y = 1.98 - LOOKY;
      const Y2 = Y * CT, Z2 = Y * ST;
      const sc = F / (D - Z2);
      const sx = CX, sy = CY - Y2 * sc;
      const s = ps * (1 + 0.06 * Math.sin(t * 4));

      ctx.fillStyle = "#ffd76e";
      for (let r = 0; r < 8; r++) {
        const a = (r / 8) * TAU + t * 0.3;
        const length = (r % 2 ? 70 : 120) * s;
        for (let d = 40; d < length; d += 11) {
          ctx.globalAlpha = Math.max(0, 0.8 * (1 - d / length));
          ctx.fillText(r % 2 ? "." : ":", sx + Math.cos(a) * d, sy + Math.sin(a) * d);
        }
      }
      ctx.globalAlpha = 1;

      const rO = 58 * s, rI = 24 * s;
      const pts = [];
      for (let q = 0; q < 10; q++) {
        const aa = -Math.PI / 2 + (q * Math.PI) / 5;
        const rr = q % 2 ? rI : rO;
        pts.push([sx + rr * Math.cos(aa), sy + rr * Math.sin(aa)]);
      }
      for (let yy = sy - rO; yy < sy + rO; yy += cellH) {
        for (let xx = sx - rO; xx < sx + rO; xx += cellW) {
          const gx = xx + cellW / 2, gy = yy + cellH / 2;
          let inside = false;
          for (let i = 0, j = 9; i < 10; j = i++) {
            const [xi, yi] = pts[i], [xj, yj] = pts[j];
            if ((yi > gy) !== (yj > gy) && gx < ((xj - xi) * (gy - yi)) / (yj - yi + 1e-9) + xi) inside = !inside;
          }
          if (inside) {
            ctx.fillStyle = Math.hypot(gx - sx, gy - sy) < rI ? "#fff3b0" : "#ffcc3a";
            ctx.fillText("#", gx, gy);
          }
        }
      }
    }

    // 飄雪
    const snowOn = 0.9 * clamp(t / 1.4);
    const f = SCENE.flakes;
    ctx.fillStyle = "#cedeff";
    for (let i = 0; i < f.length; i += 4) {
      const spd = 0.32 + 0.12 * f[i + 2];
      const fx = f[i] + 0.024 * Math.sin(t * 0.8 + f[i + 3] * TAU);
      const fy = (((f[i + 1] * 3.2 - t * spd) % 3.2) + 3.2) % 3.2;
      const c = ((Math.floor(fx * cols) % cols) + cols) % cols;
      const r = Math.floor((1 - fy / 3.2) * rows) % rows;
      const depth = 0.3 + 0.7 * f[i + 2];
      ctx.globalAlpha = (0.35 + 0.65 * depth) * snowOn * 0.85;
      ctx.fillText(depth > 0.75 ? "*" : depth > 0.5 ? "+" : ".", c * cellW + cellW / 2, r * cellH + cellH / 2);
    }
    ctx.globalAlpha = 1;
  }

  /* ---------- 動畫迴圈 ---------- */
  let running = false, rafId = 0, t0 = 0, last = 0, phase = 0;

  function frame() {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    const now = performance.now();
    if (now - last < 33) return;             // 約 30 FPS
    last = now;
    const t = (now - t0) / 1000;
    render(t);
    if (phase < 1 && t > T0) { phase = 1; hooks.onPhase && hooks.onPhase("grow"); }
    if (phase < 2 && progress("lights", t) > 0) { phase = 2; hooks.onPhase && hooks.onPhase("lights"); }
    if (phase < 3 && progress("star", t) >= 1) { phase = 3; hooks.onPhase && hooks.onPhase("done"); }
    if (phase < 4 && t >= T1 + 0.5) { phase = 4; hooks.onPhase && hooks.onPhase("ready"); }
  }

  function start() {
    stop();
    if (!SCENE) SCENE = generateScene();
    resize();
    phase = 0;
    t0 = performance.now();
    last = 0;
    running = true;
    frame();
  }
  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(() => { if (running) resize(); }).observe(stage);
  }

  return { start, stop, _debug: { generateScene, render, resize, get state() { return { cols, rows, cellW, cellH }; }, setScene(s) { SCENE = s; } } };
}
/* TREE3D:END */

(() => {
  const cfg = window.MISSION_CONFIG;
  const $ = (id) => document.getElementById(id);
  const screens = ["start","identity","memory","error","unlock","tree","final"];
  const progress = {identity:12,memory:32,error:62,unlock:74,tree:88,final:100};
  let identityIndex=0, memoryIndex=0, selectedIdentity=null, selectedMemory=null, soundOn=false, audioCtx=null;
  let treeBoot = null;

  /* ==========================================
     背景音樂
     ========================================== */
  const bgm = document.getElementById('bgmAudio');
  const musicToggle = document.getElementById('musicToggle');

  let musicOn = true;
  let startedByUser = false;

  bgm.volume = 0.35;
  musicToggle.textContent = '♪ 音樂 ON';

  function tryPlayBgm() {
    if (!musicOn) return;
    bgm.play().then(() => {
      startedByUser = true;
    }).catch(() => {
      // 被瀏覽器阻擋時，等下一次互動再試
    });
  }

  tryPlayBgm();
  ['pointerdown', 'keydown'].forEach(evt => {
    window.addEventListener(evt, () => {
      if (!startedByUser && musicOn) tryPlayBgm();
    }, { once: true });
  });

  musicToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    if (musicOn) {
      bgm.pause();
      musicOn = false;
      musicToggle.textContent = '♪ 音樂 OFF';
    } else {
      musicOn = true;
      musicToggle.textContent = '♪ 音樂 ON';
      tryPlayBgm();
    }
  });

  /* ==========================================
     禮物選擇 -> Discord
     注意：Webhook 網址寫在前端等於公開，請先到 Discord 刪除舊的並建立新的，
     再貼到下面。
     ========================================== */
    const NOTIFY_URL = "https://script.google.com/macros/s/AKfycbzlZ9mMvc5frY7N53drf3y0T-YjyYxxF9388L57xQ_Mv1kkn4zld-14C-dSRF_3N7l0nQ/exec";

  document.querySelectorAll('.gift-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const choice = btn.dataset.gift;
      const status = document.getElementById('giftStatus');

      document.querySelectorAll('.gift-btn').forEach(b => b.disabled = true);
      btn.classList.add('chosen');
      status.textContent = `已為你登記「${choice}」，聖誕老人收到囉！`;

      if (!NOTIFY_URL.startsWith('https://')) return;
      try {
        await fetch(NOTIFY_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({ choice })
        });
      } catch (e) {
        console.error('傳送失敗', e);
      }
    });
  });

  /* ==========================================
     聖誕樹（3D 字元版）
     舊的 <pre> 樹、星星、燈泡不再使用，改隱藏；
     舞台改成 9:10 的比例，3D 樹用 canvas 畫在裡面。
     ========================================== */
  const treeStage = document.querySelector('.tree-stage');
  ["treeCode", "treeStar", "treeLights"].forEach(id => {
    const el = $(id);
    if (el) el.style.display = "none";
  });
  Object.assign(treeStage.style, {
    width: "min(100%, 500px)",
    height: "auto",
    aspectRatio: "9 / 10"
  });

  const tree3d = createTree3D(treeStage, {
    onPhase(p) {
      if (p === "grow") $("treeStatus").textContent = "GROWING THE TREE...";
      else if (p === "lights") { $("treeStatus").textContent = "GENERATING LIGHTS..."; beep(600); }
      else if (p === "done") { $("treeStatus").textContent = "CHRISTMAS TREE: COMPLETE · HAPPINESS: LOADED"; beep(880, .2); }
      else if (p === "ready") $("treeContinue").hidden = false;
    }
  });

  /* ==========================================
     畫面切換與音效
     ========================================== */
  function showScreen(name){
    screens.forEach(s=>$("screen-"+s).classList.toggle("active",s===name));
    const showProgress = name!=="start";
    $("progressWrap").hidden=!showProgress;
    if(showProgress){const p=progress[name]||0;$("progressFill").style.width=p+"%";$("progressValue").textContent=p+"%";}
    window.scrollTo({top:0,behavior:"smooth"});
  }
  function beep(freq=660,duration=.07){
    if(!soundOn)return;
    try{audioCtx=audioCtx||new (window.AudioContext||window.webkitAudioContext)();const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.frequency.value=freq;o.type="sine";g.gain.setValueAtTime(.045,audioCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,audioCtx.currentTime+duration);o.connect(g);g.connect(audioCtx.destination);o.start();o.stop(audioCtx.currentTime+duration);}catch(e){}
  }
  $("soundToggle").addEventListener("click",()=>{soundOn=!soundOn;$("soundToggle").setAttribute("aria-pressed",String(soundOn));$("soundToggle").querySelector("span").textContent="音效 "+(soundOn?"ON":"OFF");beep(740);});

  /* ==========================================
     題目
     ========================================== */
  function renderQuestion(kind,index){
    const list=kind==="identity"?cfg.IDENTITY_QUESTIONS:cfg.MEMORY_QUESTIONS;
    const q=list[index], prefix=kind==="identity"?"identity":"memory";
    $(prefix+"Question").textContent=q.question;
    $(prefix+"Count").textContent=kind==="identity"?`QUESTION ${String(index+1).padStart(2,"0")} / 03`:`MEMORY ${String(index+1).padStart(2,"0")} / 05`;
    $(prefix+"Feedback").textContent="";
    $(prefix+"Next").disabled=true;
    if(kind==="identity")selectedIdentity=null;else selectedMemory=null;
    const container=$(prefix+"Answers");container.innerHTML="";
    q.options.forEach((option,i)=>{
      const b=document.createElement("button");b.type="button";b.className="answer-btn";b.textContent=String.fromCharCode(65+i)+". "+option;
      b.addEventListener("click",()=>{
        if(kind==="identity"?selectedIdentity!==null:selectedMemory!==null)return;
        if(kind==="identity")selectedIdentity=i;else selectedMemory=i;
        const correct=i===q.answer;b.classList.add("selected",correct?"correct":"wrong");
        [...container.children].forEach((el,j)=>{el.disabled=true;if(j===q.answer)el.classList.add("correct");});
        $(prefix+"Feedback").textContent=correct?q.correctText:q.wrongText;
        $(prefix+"Next").disabled=false;beep(correct?820:360);
      });
      container.appendChild(b);
    });
    if(kind==="memory"){$("memoryDots").innerHTML=Array.from({length:5},(_,i)=>`<i class="${i<index?"done":i===index?"current":""}"></i>`).join("");}
  }
  $("startBtn").addEventListener("click",()=>{identityIndex=0;renderQuestion("identity",identityIndex);showScreen("identity");beep(700);});
  $("identityNext").addEventListener("click",()=>{
    identityIndex++;
    if(identityIndex<cfg.IDENTITY_QUESTIONS.length)renderQuestion("identity",identityIndex);
    else{memoryIndex=0;renderQuestion("memory",memoryIndex);showScreen("memory");}
  });
  $("memoryNext").addEventListener("click",()=>{
    memoryIndex++;
    if(memoryIndex<cfg.MEMORY_QUESTIONS.length)renderQuestion("memory",memoryIndex);
    else showScreen("error");
  });
  function errorChoice(brave){
    $("errorReply").textContent=brave?"勇氣可嘉！已將你的膽量存入系統（永久保存）。":"拒絕無效。聖誕老人不接受退件，請繼續保持勇敢。";
    $("errorYes").disabled=true;$("errorNo").disabled=true;beep(540);
    setTimeout(()=>showScreen("unlock"),1250);
  }
  $("errorYes").addEventListener("click",()=>errorChoice(true));
  $("errorNo").addEventListener("click",()=>errorChoice(false));
  function unlock(){
    const entered=$("giftPassword").value.trim().toLocaleLowerCase();
    if(entered===String(cfg.ACCESS_CODE).trim().toLocaleLowerCase()){
      $("passwordFeedback").textContent="ACCESS GRANTED. 聖誕禮物即將生成……";$("passwordFeedback").style.color="#56835d";
      $("unlockBtn").disabled=true;setTimeout(()=>startTree(),800);
    }else{$("passwordFeedback").textContent="密碼不正確。提示：我給你的暱稱是什麼？問問你的記憶資料庫，或再猜一次？";$("passwordFeedback").style.color="var(--red)";beep(260);}
  }
  $("unlockBtn").addEventListener("click",unlock);
  $("giftPassword").addEventListener("keydown",e=>{if(e.key==="Enter")unlock();});

  /* ==========================================
     聖誕樹動畫
     ========================================== */
  function startTree(){
    showScreen("tree");
    $("treeContinue").hidden=true;
    $("treeStatus").textContent="INITIALIZING CHRISTMAS TREE...";
    tree3d.stop();
    clearTimeout(treeBoot);
    // 稍微延後，讓畫面先顯示「INITIALIZING」，再開始產生 3D 場景
    treeBoot=setTimeout(()=>{tree3d.start();},80);
  }

  $("treeContinue").addEventListener("click",()=>{
    tree3d.stop();
    $("letterBody").textContent=cfg.FINAL_LETTER;
    $("physicalGiftText").textContent=cfg.PHYSICAL_GIFT_TEXT;
    showScreen("final");beep(740,.15);
  });
  $("replayBtn").addEventListener("click",()=>{
    tree3d.stop();
    identityIndex=0;memoryIndex=0;$("errorYes").disabled=false;$("errorNo").disabled=false;$("giftPassword").value="";$("passwordFeedback").textContent="";$("unlockBtn").disabled=false;
    showScreen("start");
  });

  /* ==========================================
     雪花
     ========================================== */
  function makeSnow(){
    const layer=document.querySelector(".snow-layer");
    for(let i=0;i<26;i++){const f=document.createElement("span");f.className="snowflake";f.textContent=Math.random()>.5?"•":"✳";f.style.left=Math.random()*100+"%";f.style.animationDuration=(9+Math.random()*13)+"s";f.style.animationDelay=(-Math.random()*18)+"s";f.style.fontSize=(5+Math.random()*8)+"px";f.style.opacity=(.2+Math.random()*.5);layer.appendChild(f);}
  }
  makeSnow();
})();
