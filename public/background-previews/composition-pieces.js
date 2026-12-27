/**
 * Peças inline para preview-composicao-escura.html
 * (iframes aninhados não renderizam de forma confiável no fundo do app)
 */
(() => {
  'use strict';

  const TAU = Math.PI * 2;

  function gauss() {
    let u = 0;
    let v = 0;
    while (u === 0) u = Math.random();
    while (v === 0) v = Math.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v);
  }

  function initRings(state, W, H, cfg) {
    state.ringDebris = [];
    if (!cfg?.enabled) return;
    const baseR = Math.min(W, H) * cfg.radiusScale;
    for (let i = 0; i < 250; i++) {
      const t = Math.random();
      state.ringDebris.push({
        ang: Math.random() * TAU,
        r: baseR * (0.6 + t * 0.5),
        speed: 0.0001 + (1 - t) * 0.0001,
        size: 0.55 + Math.random() * 1.35,
        a: 0.45 + Math.random() * 0.45,
        yScale: 0.25,
        tone: Math.random(),
      });
    }
  }

  function ringBaseR(W, H, cfg) {
    return Math.min(W, H) * cfg.radiusScale * 0.55;
  }

  function drawRings(ctx, state, W, H, now, reduced, cfg) {
    if (!cfg?.enabled || !state.ringDebris?.length) return;
    const cx = W * cfg.cx;
    const cy = H * cfg.cy;
    const ringOp = cfg.opacity;

    const back = [];
    const front = [];
    const speedScale = cfg.speedScale ?? 1;
    for (const d of state.ringDebris) {
      const ang = d.ang + (reduced ? 0 : now * d.speed * speedScale);
      if (Math.sin(ang) < 0) back.push({ d, ang });
      else front.push({ d, ang });
    }

    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    for (const item of back) {
      const x = cx + Math.cos(item.ang) * item.d.r;
      const y = cy + Math.sin(item.ang) * item.d.r * item.d.yScale;
      const tone = item.d.tone < 0.5 ? [138, 106, 80] : [58, 42, 32];
      ctx.globalAlpha = item.d.a * ringOp;
      ctx.fillStyle = `rgb(${tone[0]},${tone[1]},${tone[2]})`;
      ctx.beginPath();
      ctx.arc(x, y, item.d.size, 0, TAU);
      ctx.fill();
    }

    const shadowW = ringBaseR(W, H, cfg);
    const shadowG = ctx.createLinearGradient(cx, cy - 5, cx, cy + 5);
    shadowG.addColorStop(0, 'rgba(0,0,0,0)');
    shadowG.addColorStop(0.5, 'rgba(0,0,0,0.55)');
    shadowG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = ringOp * 0.85;
    ctx.fillStyle = shadowG;
    ctx.fillRect(cx - shadowW, cy - 5, shadowW * 2, 10);

    ctx.globalCompositeOperation = 'screen';
    for (const item of front) {
      const x = cx + Math.cos(item.ang) * item.d.r;
      const y = cy + Math.sin(item.ang) * item.d.r * item.d.yScale;
      const tone = item.d.tone < 0.5 ? [175, 138, 108] : [95, 72, 55];
      ctx.globalAlpha = item.d.a * ringOp;
      ctx.fillStyle = `rgb(${tone[0]},${tone[1]},${tone[2]})`;
      ctx.beginPath();
      ctx.arc(x, y, item.d.size, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function initGoldSwarm(state, W, H, cfg) {
    state.goldStars = [];
    if (!cfg?.enabled) return;
    const maxR = Math.min(W, H) * cfg.radiusScale;
    for (let i = 0; i < 400; i++) {
      const t = Math.pow(Math.random(), 2);
      const r = t * maxR;
      const ang = Math.random() * TAU;
      state.goldStars.push({
        x: Math.cos(ang) * r,
        y: Math.sin(ang) * r,
        size: 0.5 + (1 - t) * 1.2 + Math.random() * 0.5,
        a: 0.4 + (1 - t) * 0.5,
        phase: Math.random() * TAU,
        freq: 0.001 + Math.random() * 0.002,
      });
    }
  }

  function drawGoldSwarm(ctx, state, W, H, now, reduced, cfg) {
    if (!cfg?.enabled || !state.goldStars?.length) return;
    const cx = W * cfg.cx;
    const cy = H * cfg.cy;
    const coreR = Math.min(W, H) * cfg.radiusScale * 0.25;
    const op = cfg.opacity;

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const coreG = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 3);
    coreG.addColorStop(0, `rgba(255, 250, 230, ${0.4 * op})`);
    coreG.addColorStop(0.5, `rgba(230, 194, 41, ${0.15 * op})`);
    coreG.addColorStop(1, 'rgba(230, 194, 41, 0)');
    ctx.fillStyle = coreG;
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * 3, 0, TAU);
    ctx.fill();

    for (const s of state.goldStars) {
      const tw = reduced ? 1 : 0.6 + 0.4 * Math.sin(now * s.freq + s.phase);
      ctx.fillStyle = `rgba(255, 250, 230, ${(s.a * tw * op).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(cx + s.x, cy + s.y, s.size, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function initHoneycomb(state) {
    state.honeyStars = Array.from({ length: 85 }, () => ({
      x: gauss() * 0.08,
      y: gauss() * 0.08,
      r: Math.random() * 1.2 + 0.3,
      a: Math.random() * 0.5 + 0.25,
      phase: Math.random() * TAU,
    }));
  }

  function drawHoneycomb(ctx, state, W, H, now, reduced, cfg) {
    if (!cfg?.enabled || !state.honeyStars?.length) return;
    const cx = W * cfg.cx;
    const cy = H * cfg.cy;
    const scale = Math.min(W, H) * cfg.scale;
    const breath = reduced ? 1 : 1 + 0.06 * Math.sin(now * 0.0002 * cfg.speed * 3);
    const op = cfg.opacity;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const s of state.honeyStars) {
      const tw = reduced ? 1 : 0.85 + 0.15 * Math.sin(now * 0.0005 + s.phase);
      ctx.globalAlpha = s.a * tw * op;
      ctx.fillStyle = s.r > 1 ? '#e8c18a' : '#f2d9b8';
      ctx.beginPath();
      ctx.arc(cx + s.x * scale * breath, cy + s.y * scale * breath, s.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  }

  function initLens(state, W, H) {
    state.lensStars = [];
    const count = Math.min(150, Math.floor((W * H) / 10000));
    for (let i = 0; i < count; i++) {
      state.lensStars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.3 + Math.random() * 0.6,
        a: 0.2 + Math.random() * 0.4,
      });
    }
  }

  function drawLens(ctx, state, W, H, now, reduced, cfg) {
    if (!cfg?.enabled || !state.lensStars?.length) return;
    if (state.lensMotionStart == null) state.lensMotionStart = now;
    const elapsed = Math.max(0, now - state.lensMotionStart);
    const driftedX = ((cfg.cx + elapsed * (cfg.driftX ?? 0)) % 1 + 1) % 1;
    const cx = W * driftedX;
    const cy = H * cfg.cy;
    const R = Math.min(W, H) * cfg.radiusScale;
    const lensR = R * 1.5;
    const op = cfg.opacity;

    ctx.save();
    for (const s of state.lensStars) {
      const dx = s.x - cx;
      const dy = s.y - cy;
      const dist = Math.hypot(dx, dy);
      let drawX = s.x;
      let drawY = s.y;
      let drawR = s.r;
      let drawA = s.a;
      if (dist < lensR && dist > R) {
        const factor = lensR / dist;
        drawX = cx + dx * factor;
        drawY = cy + dy * factor;
        drawR = s.r * (1 + (1 - dist / lensR) * 1.5);
        drawA = s.a * (1 + (1 - dist / lensR) * 0.5);
      } else if (dist <= R) {
        drawA = 0;
      }
      if (drawA > 0) {
        const tw = reduced ? 1 : 0.7 + 0.3 * Math.sin(now * 0.001 + s.x);
        ctx.fillStyle = `rgba(200, 180, 140, ${(drawA * tw * op).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(drawX, drawY, drawR, 0, TAU);
        ctx.fill();
      }
    }

    ctx.globalCompositeOperation = 'lighter';
    const ringG = ctx.createRadialGradient(cx, cy, R * 0.95, cx, cy, R * 1.3);
    ringG.addColorStop(0, 'rgba(196, 160, 112, 0)');
    const pulse = reduced ? 0.15 : 0.12 + 0.04 * Math.sin(now * 0.0008);
    ringG.addColorStop(0.5, `rgba(196, 160, 112, ${(pulse * op).toFixed(3)})`);
    ringG.addColorStop(1, 'rgba(196, 160, 112, 0)');
    ctx.fillStyle = ringG;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.3, 0, TAU);
    ctx.fill();

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(1, 1, 2, ${op})`;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function initNebula(state, W, H, cfg) {
    state.cinabrioBlobs = [];
    if (!cfg?.enabled) return;
    const baseR = Math.min(W, H) * 0.35 * (cfg.scale ?? 1);
    const colors = [
      [156, 58, 31], [122, 45, 24], [180, 70, 35], [90, 30, 18],
      [140, 50, 28], [165, 60, 30], [110, 40, 22],
    ];
    for (let i = 0; i < 7; i++) {
      const ang = (i / 7) * TAU + (i % 2) * 0.13;
      const dist = baseR * (0.28 + (i % 4) * 0.14);
      state.cinabrioBlobs.push({
        ox: Math.cos(ang) * dist,
        oy: Math.sin(ang) * dist * 0.6,
        r: baseR * (0.52 + (i % 3) * 0.18),
        baseA: 0.05 + (i % 3) * 0.012,
        phase: i * 1.37,
        freq: 0.00012 + (i % 3) * 0.00005,
        driftA: 6 + (i % 4) * 2,
        driftF: 0.00016 + (i % 3) * 0.00004,
        color: colors[i],
      });
    }
  }

  function drawNebula(ctx, state, W, H, now, reduced, cfg) {
    ctx.clearRect(0, 0, W, H);
    if (!cfg?.enabled || !state.cinabrioBlobs?.length) return;
    const cx = W * (cfg.cx ?? 0.5);
    const cy = H * (cfg.cy ?? 0.5);
    const motion = cfg.speed ?? 0.2;
    const opacity = cfg.opacity ?? 0.48;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const blob of state.cinabrioBlobs) {
      const t = reduced ? 0 : now * motion;
      const pulse = reduced ? 1 : 0.85 + 0.15 * Math.sin(t * blob.freq + blob.phase);
      const dx = reduced ? 0 : Math.sin(t * blob.driftF + blob.phase) * blob.driftA;
      const dy = reduced ? 0 : Math.cos(t * blob.driftF * 0.8 + blob.phase) * blob.driftA;
      const x = cx + blob.ox + dx;
      const y = cy + blob.oy + dy;
      const a = blob.baseA * pulse * opacity;
      const [r, g, b] = blob.color;
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, blob.r);
      gradient.addColorStop(0, `rgba(${r},${g},${b},${a.toFixed(3)})`);
      gradient.addColorStop(0.5, `rgba(${r},${g},${b},${(a * 0.4).toFixed(3)})`);
      gradient.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, blob.r, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function initAmberDrift(state, W, H, cfg) {
    state.amberGrains = [];
    if (!cfg?.enabled) return;
    const count = Math.min(700, Math.max(220, Math.floor((W * H * 0.3) / 2400)));
    const bandY = cfg.cy ?? 0.5;
    const bandHeight = 0.3 * (cfg.scale ?? 1);
    for (let i = 0; i < count; i++) {
      state.amberGrains.push({
        x: Math.random(),
        y: bandY - bandHeight / 2 + Math.random() * bandHeight,
        r: 0.35 + Math.random() * 0.9,
        alpha: 0.2 + Math.random() * 0.5,
        phase: Math.random() * TAU,
      });
    }
  }

  function drawAmberDrift(ctx, state, W, H, now, reduced, cfg) {
    if (!cfg?.enabled || !state.amberGrains?.length) return;
    const bandY = H * (cfg.cy ?? 0.5);
    const bandHeight = H * 0.3 * (cfg.scale ?? 1);
    const amberTime = now * (cfg.speed ?? 0.03) * 0.0006;
    const pulse = reduced ? 1 : 0.9 + 0.1 * Math.sin(amberTime);
    const opacity = (cfg.opacity ?? 0.07) * pulse;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const gradient = ctx.createLinearGradient(0, bandY - bandHeight / 2, 0, bandY + bandHeight / 2);
    gradient.addColorStop(0, 'rgba(202, 161, 90, 0)');
    gradient.addColorStop(0.5, `rgba(202, 161, 90, ${opacity.toFixed(3)})`);
    gradient.addColorStop(1, 'rgba(202, 161, 90, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, bandY - bandHeight / 2, W, bandHeight);

    for (const grain of state.amberGrains) {
      const flicker = reduced ? 1 : 0.7 + 0.3 * Math.sin(amberTime * 2 + grain.phase);
      ctx.globalAlpha = grain.alpha * flicker * opacity * 3;
      ctx.fillStyle = '#5a3c1a';
      ctx.beginPath();
      ctx.arc(grain.x * W, grain.y * H, grain.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function initGalaxies(state, W, H, cfg) {
    state.galaxies = [];
    if (!cfg?.enabled) return;
    const positions = [[0.72, 0.16], [0.93, 0.44], [0.35, 0.78], [0.12, 0.28], [0.58, 0.9]];
    const types = ['spiral', 'elliptical', 'spiral', 'elliptical', 'spiral'];
    const minDim = Math.min(W, H);
    const count = Math.min(cfg.count ?? positions.length, positions.length);
    for (let i = 0; i < count; i++) {
      state.galaxies.push({
        x: positions[i][0],
        y: positions[i][1],
        size: minDim * (cfg.sizeScale ?? 0.035) * (0.72 + (i % 3) * 0.16),
        type: types[i],
        rotation: [-28, 42, 58, -12, 18][i],
        tilt: [0.44, 1, 0.38, 1, 0.5][i],
        speed: (cfg.speed ?? 0.00000055) * (0.75 + (i % 3) * 0.12),
        phase: i * 1.9,
      });
    }
  }

  function drawGalaxies(ctx, state, W, H, now, reduced, cfg) {
    if (!cfg?.enabled || !state.galaxies?.length) return;
    if (state.galaxiesMotionStart == null) state.galaxiesMotionStart = now;
    const elapsed = Math.max(0, now - state.galaxiesMotionStart);
    const opacity = cfg.opacity ?? 0.52;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const galaxy of state.galaxies) {
      const xNorm = ((galaxy.x - (reduced ? 0 : elapsed * galaxy.speed)) % 1 + 1) % 1;
      const x = xNorm * W;
      const y = galaxy.y * H;
      const size = galaxy.size;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((galaxy.rotation * Math.PI) / 180);
      ctx.globalAlpha = opacity;

      if (galaxy.type === 'elliptical') {
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.7);
        grad.addColorStop(0, 'rgba(255, 248, 220, 0.7)');
        grad.addColorStop(0.35, 'rgba(255, 210, 150, 0.3)');
        grad.addColorStop(0.7, 'rgba(180, 170, 255, 0.08)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.ellipse(0, 0, size * 0.55, size * 0.32, 0, 0, TAU);
        ctx.fill();
      } else {
        ctx.scale(1, galaxy.tilt);
        const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.75);
        halo.addColorStop(0, 'rgba(255, 220, 170, 0.12)');
        halo.addColorStop(0.45, 'rgba(150, 160, 255, 0.05)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.75, 0, TAU);
        ctx.fill();

        for (let arm = 0; arm < 2; arm++) {
          const offset = arm * Math.PI;
          for (let theta = 0.2; theta < 4.8 * Math.PI; theta += 0.22) {
            const radius = size * 0.07 * Math.exp(0.17 * theta);
            if (radius > size * 0.5) break;
            const t = theta / (4.8 * Math.PI);
            const px = Math.cos(theta + offset) * radius;
            const py = Math.sin(theta + offset) * radius;
            ctx.fillStyle = t < 0.22 ? 'rgba(255,245,210,0.8)' : 'rgba(210,220,255,0.65)';
            ctx.beginPath();
            ctx.arc(px, py, Math.max(0.35, 1.1 - t * 0.7), 0, TAU);
            ctx.fill();
          }
        }
        const core = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.12);
        core.addColorStop(0, 'rgba(255,252,230,0.9)');
        core.addColorStop(0.5, 'rgba(255,210,130,0.45)');
        core.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.12, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function initPlanets(state, W, H, cfg) {
    state.planets = [];
    if (!cfg?.enabled) return;
    const positions = [
      [0.78, 0.34],
      [0.52, 0.62],
      [0.92, 0.48],
      [0.3, 0.2],
      [0.68, 0.82],
    ];
    const colors = ['#8b7967', '#58727a', '#9a6d50', '#716782', '#7d855f'];
    const minDim = Math.min(W, H);
    const count = Math.min(cfg.count ?? positions.length, positions.length);
    for (let i = 0; i < count; i++) {
      const [x, y] = positions[i];
      state.planets.push({
        x,
        y,
        radius: minDim * (cfg.sizeScale ?? 0.01) * (0.72 + (i % 3) * 0.16),
        color: colors[i % colors.length],
        speed: (cfg.speed ?? 0.0000007) * (0.78 + (i % 4) * 0.1),
        phase: i * 1.7,
      });
    }
    const ringedPositions = [[0.08, 0.18], [0.34, 0.08], [0.66, 0.72]];
    const ringedColors = ['#a9b4c7', '#c4bca8', '#7f9aa8'];
    const ringedCount = Math.min(cfg.ringedCount ?? 0, ringedPositions.length);
    for (let i = 0; i < ringedCount; i++) {
      const [x, y] = ringedPositions[i];
      state.planets.push({
        x,
        y,
        radius: minDim * (cfg.sizeScale ?? 0.01) * (1.05 + i * 0.12),
        color: ringedColors[i],
        speed: (cfg.speed ?? 0.0000007) * (0.65 + i * 0.08),
        phase: 4 + i * 1.4,
        ringed: true,
      });
    }
  }

  function drawPlanets(ctx, state, W, H, now, reduced, cfg) {
    if (!cfg?.enabled || !state.planets?.length) return;
    if (state.planetsMotionStart == null) state.planetsMotionStart = now;
    const elapsed = Math.max(0, now - state.planetsMotionStart);
    const opacity = cfg.opacity ?? 0.45;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const planet of state.planets) {
      const xNorm = ((planet.x - (reduced ? 0 : elapsed * planet.speed)) % 1 + 1) % 1;
      const x = xNorm * W;
      const y = planet.y * H;
      const r = planet.radius;
      if (planet.ringed) {
        ctx.strokeStyle = `rgba(220, 228, 238, ${0.42 * opacity})`;
        ctx.lineWidth = Math.max(0.45, r * 0.075);
        ctx.beginPath();
        ctx.ellipse(x, y + r * 0.06, r * 1.7, r * 0.34, -0.3, 0, TAU);
        ctx.stroke();
      }
      const glow = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r * 1.8);
      glow.addColorStop(0, `rgba(220, 205, 180, ${0.18 * opacity})`);
      glow.addColorStop(0.55, `rgba(150, 125, 100, ${0.06 * opacity})`);
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.8, 0, TAU);
      ctx.fill();

      const sphere = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.08, x, y, r);
      sphere.addColorStop(0, `rgba(235, 224, 205, ${0.75 * opacity})`);
      sphere.addColorStop(0.32, planet.color);
      sphere.addColorStop(1, 'rgba(10, 10, 14, 0.9)');
      ctx.fillStyle = sphere;
      ctx.globalAlpha = 0.9;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = opacity;

      ctx.strokeStyle = planet.ringed
        ? `rgba(220, 228, 238, ${0.3 * opacity})`
        : `rgba(196, 170, 140, ${0.18 * opacity})`;
      ctx.lineWidth = Math.max(0.35, r * (planet.ringed ? 0.08 : 0.06));
      ctx.beginPath();
      ctx.ellipse(x, y + r * 0.04, r * (planet.ringed ? 1.7 : 1.4), r * (planet.ringed ? 0.34 : 0.28), -0.22, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function initEmberStars(state, W, H, cfg) {
    state.emberStars = [];
    if (!cfg?.enabled) return;
    const count = Math.min(cfg.count ?? 260, 900);
    const colors = ['#c4a890', '#e8d4c0', '#ffffff', '#ffc98a', '#ff9a6c'];
    for (let i = 0; i < count; i++) {
      const layer = i % colors.length;
      state.emberStars.push({
        x: Math.random(),
        y: Math.random(),
        size: 0.35 + Math.random() * (layer >= 3 ? 1.35 : 0.75),
        color: colors[layer],
        alpha: 0.28 + Math.random() * 0.62,
        phase: Math.random() * TAU,
        twinkle: 0.35 + Math.random() * 1.1,
        speed: (cfg.speed ?? 0.0000008) * (0.65 + Math.random() * 0.7),
        flare: layer >= 3 && Math.random() < 0.12,
      });
    }
  }

  function drawEmberStars(ctx, state, W, H, elapsedSeconds, reduced, cfg) {
    if (!cfg?.enabled || !state.emberStars?.length) return;
    const opacity = cfg.opacity ?? 0.62;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const star of state.emberStars) {
      const xNorm = ((star.x - (reduced ? 0 : elapsedSeconds * star.speed * 1000)) % 1 + 1) % 1;
      const x = xNorm * W;
      const y = star.y * H;
      const twinkle = reduced ? 0.85 : 0.65 + 0.35 * Math.sin(elapsedSeconds * star.twinkle + star.phase);
      const alpha = star.alpha * twinkle * opacity;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(x, y, star.size * 0.5, 0, TAU);
      ctx.fill();
      if (star.flare) {
        const flare = star.size * 2.8;
        ctx.globalAlpha = alpha * 0.14;
        ctx.fillRect(x - flare, y - 0.25, flare * 2, 0.5);
        ctx.fillRect(x - 0.25, y - flare, 0.5, flare * 2);
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function initDenseStars(state, cfg) {
    state.denseStars = [];
    if (!cfg?.enabled) return;
    const count = Math.min(cfg.count ?? 2800, 6000);
    const colors = ['#b8c8e8', '#cad7ff', '#f8f7ff', '#fff4ea', '#ffd2a1', '#ffb478'];
    for (let i = 0; i < count; i++) {
      const x = Math.random();
      const inBand = Math.random() < 0.55;
      const bandCenter = 0.5 - 0.35 * (x - 0.5);
      const y = inBand
        ? bandCenter + (Math.random() + Math.random() - 1) * 0.23
        : Math.random();
      state.denseStars.push({
        x,
        y: Math.max(-0.1, Math.min(1.1, y)),
        size: 0.18 + Math.random() * 0.62,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: 0.16 + Math.random() * 0.5,
        phase: Math.random() * TAU,
        twinkle: 0.35 + Math.random() * 1.2,
        speed: (cfg.speed ?? 0.00000035) * (0.7 + Math.random() * 0.6),
      });
    }
  }

  function drawDenseStars(ctx, state, W, H, elapsedSeconds, reduced, cfg) {
    if (!cfg?.enabled || !state.denseStars?.length) return;
    const opacity = cfg.opacity ?? 0.46;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const star of state.denseStars) {
      const xNorm = ((star.x - (reduced ? 0 : elapsedSeconds * star.speed * 1000)) % 1 + 1) % 1;
      const x = xNorm * W;
      const y = star.y * H;
      const twinkle = reduced ? 0.9 : 0.72 + 0.28 * Math.sin(elapsedSeconds * star.twinkle + star.phase);
      ctx.globalAlpha = star.alpha * twinkle * opacity;
      ctx.fillStyle = star.color;
      ctx.fillRect(x, y, star.size, star.size);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function initSpace2Stars(state, cfg) {
    state.space2Stars = [];
    if (!cfg?.enabled) return;
    const count = Math.min(cfg.count ?? 1200, 2600);
    const layers = [
      { weight: 0.6, size: 0.5, speed: 0.00625, opacity: 0.3, color: '#e0e7ff' },
      { weight: 0.3, size: 1, speed: 0.01875, opacity: 0.6, color: '#ffffff' },
      { weight: 0.08, size: 1.5, speed: 0.0375, opacity: 0.9, color: '#fbbf24' },
      { weight: 0.02, size: 2, speed: 0.0625, opacity: 1, color: '#60a5fa' },
    ];
    for (let i = 0; i < count; i++) {
      let pick = Math.random();
      let layer = layers[0];
      for (const candidate of layers) {
        pick -= candidate.weight;
        if (pick <= 0) { layer = candidate; break; }
      }
      state.space2Stars.push({
        x: Math.random(),
        y: Math.random(),
        size: layer.size * (0.5 + Math.random()),
        speed: layer.speed * (0.5 + Math.random()),
        alpha: layer.opacity,
        phase: Math.random() * TAU,
        twinkle: 0.01 + Math.random() * 0.02,
        color: layer.color,
      });
    }
  }

  function drawSpace2Stars(ctx, state, W, H, elapsedSeconds, reduced, cfg) {
    if (!cfg?.enabled || !state.space2Stars?.length) return;
    const opacity = cfg.opacity ?? 0.58;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const star of state.space2Stars) {
      const x = ((star.x * W - (reduced ? 0 : elapsedSeconds * star.speed * 60)) % W + W) % W;
      const y = star.y * H;
      const twinkle = reduced ? 1 : 0.7 + 0.3 * Math.sin(elapsedSeconds * star.twinkle + star.phase);
      ctx.globalAlpha = star.alpha * twinkle * opacity;
      ctx.fillStyle = star.color;
      ctx.beginPath();
      ctx.arc(x, y, star.size, 0, TAU);
      ctx.fill();
      if (star.size > 1.5) {
        ctx.globalAlpha *= 0.3;
        ctx.beginPath();
        ctx.arc(x, y, star.size * 2, 0, TAU);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function initPulsar(state, now, cfg) {
    state.pulsar = null;
    state.pulsarNext = now + (cfg?.firstDelay ?? 9000);
  }

  function updatePulsar(state, now, reduced, W, H, cfg) {
    if (!cfg?.enabled || reduced) return;
    if (state.pulsar) {
      if (now - state.pulsar.started >= state.pulsar.duration) state.pulsar = null;
      return;
    }
    if (now < state.pulsarNext) return;
    state.pulsar = {
      x: W * (0.18 + Math.random() * 0.64),
      y: H * (0.12 + Math.random() * 0.58),
      started: now,
      duration: 2200 + Math.random() * 1200,
      maxRadius: 24 + Math.random() * 40,
      hue: Math.random() < 0.55 ? '255,190,110' : '255,225,180',
    };
    state.pulsarNext = now + (cfg.intervalMin ?? 18000) + Math.random() * ((cfg.intervalMax ?? 42000) - (cfg.intervalMin ?? 18000));
  }

  function drawPulsar(ctx, state, W, H, now, reduced, cfg) {
    if (!cfg?.enabled || reduced || !state.pulsar) return;
    const p = Math.max(0, Math.min(1, (now - state.pulsar.started) / state.pulsar.duration));
    const expand = Math.sin(p * Math.PI);
    const radius = state.pulsar.maxRadius * expand;
    const opacity = Math.max(0, (1 - p) * expand) * (cfg.opacity ?? 0.7);
    const x = state.pulsar.x;
    const y = state.pulsar.y;

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glow = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, radius));
    glow.addColorStop(0, `rgba(255,255,245,${opacity * 0.55})`);
    glow.addColorStop(0.2, `rgba(${state.pulsar.hue},${opacity * 0.35})`);
    glow.addColorStop(0.58, `rgba(${state.pulsar.hue},${opacity * 0.1})`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(1, radius), 0, TAU);
    ctx.fill();
    ctx.globalAlpha = opacity * 0.28;
    ctx.strokeStyle = `rgba(${state.pulsar.hue},1)`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(x, y, radius * 0.72, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function updateMeteor(state, now, reduced, W, H, cfg) {
    if (!cfg?.enabled || reduced) return;
    if (now > state.nextMeteor) {
      state.meteor = {
        x: Math.random() * W * 0.7,
        y: Math.random() * H * 0.3,
        vx: 6 + Math.random() * 3,
        vy: 2.5 + Math.random() * 1.5,
        life: 0,
        maxLife: 60,
        len: 80,
      };
      state.nextMeteor = now + 18000 + Math.random() * 7000;
    }
    if (!state.meteor) return;
    state.meteor.life += 1;
    state.meteor.x += state.meteor.vx;
    state.meteor.y += state.meteor.vy;
    if (
      state.meteor.life >= state.meteor.maxLife ||
      state.meteor.x > W + 100 ||
      state.meteor.y > H + 100
    ) {
      state.meteor = null;
    }
  }

  function drawMeteor(ctx, state, cfg) {
    if (!cfg?.enabled || !state.meteor) return;
    const m = state.meteor;
    const alpha = (1 - m.life / m.maxLife) * cfg.opacity;
    const tailX = m.x - m.vx * (m.len / 6);
    const tailY = m.y - m.vy * (m.len / 6);

    ctx.save();
    const g = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
    g.addColorStop(0, `rgba(245, 220, 180, ${alpha})`);
    g.addColorStop(0.3, `rgba(201, 160, 107, ${alpha * 0.7})`);
    g.addColorStop(1, 'rgba(201, 160, 107, 0)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(m.x, m.y);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 240, 210, ${alpha})`;
    ctx.beginPath();
    ctx.arc(m.x, m.y, 1.3, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  function initAll(state, W, H, pieces) {
    initNebula(state, W, H, pieces.nebula);
    initAmberDrift(state, W, H, pieces.amberDrift);
    initGalaxies(state, W, H, pieces.galaxies);
    initRings(state, W, H, pieces.rings);
    initGoldSwarm(state, W, H, pieces.goldSwarm);
    initHoneycomb(state);
    initLens(state, W, H);
    initPlanets(state, W, H, pieces.planets);
    initEmberStars(state, W, H, pieces.emberStars);
    initDenseStars(state, pieces.denseStars);
    initSpace2Stars(state, pieces.space2Stars);
    initPulsar(state, performance.now(), pieces.pulsar);
    state.meteor = null;
    state.nextMeteor = performance.now() + 5000;
  }

  function drawMidFx(ctx, state, W, H, now, reduced, pieces) {
    ctx.clearRect(0, 0, W, H);
    drawGoldSwarm(ctx, state, W, H, now, reduced, pieces.goldSwarm);
    drawHoneycomb(ctx, state, W, H, now, reduced, pieces.honeycomb);
    drawLens(ctx, state, W, H, now, reduced, pieces.lens);
    drawPlanets(ctx, state, W, H, now, reduced, pieces.planets);
  }

  window.CompositionPieces = {
    initAll,
    drawNebula,
    drawGalaxies,
    drawAmberDrift,
    drawEmberStars,
    drawDenseStars,
    drawSpace2Stars,
    updatePulsar,
    drawPulsar,
    initRings,
    drawRings,
    drawMidFx,
    updateMeteor,
    drawMeteor,
  };
})();
