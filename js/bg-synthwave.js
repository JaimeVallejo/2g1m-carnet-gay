/**
 * Fondo Synthwave Pixel-Art (Cuadrícula en perspectiva arriba/abajo + estrellas parpadeantes)
 * Fiel a la estética de las imágenes de referencia.
 */
(() => {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let width = 0;
  let height = 0;
  let stars = [];
  let scrollPhase = 0;
  let lastTs = 0;

  function buildStars() {
    const count = Math.min(72, Math.max(36, Math.floor((width * height) / 26000)));
    stars = [];
    for (let i = 0; i < count; i++) {
      const isCross = i % 3 === 0;
      const palette = ['#ffe766', '#ff8ac9', '#fff4b8', '#d7c4ff'];
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: isCross ? (Math.random() > 0.45 ? 3 : 2) : 2,
        isCross,
        color: palette[i % palette.length],
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 2.2,
      });
    }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildStars();
  }

  function drawGridPlane(isTop, phase) {
    const horizonY = isTop ? height * 0.34 : height * 0.66;
    const edgeY = isTop ? 0 : height;
    const planeHeight = Math.abs(edgeY - horizonY);
    const vanishX = width * 0.5;

    ctx.save();
    ctx.lineWidth = 1.25;

    // Perspective vertical lines fanning out from vanishing point
    const numCols = 22;
    for (let i = -numCols; i <= numCols; i++) {
      const spreadNear = (i / 10) * width * 0.88;
      const spreadFar = (i / 10) * width * 0.14;

      const grad = ctx.createLinearGradient(0, horizonY, 0, edgeY);
      grad.addColorStop(0, 'rgba(130, 68, 224, 0.05)');
      grad.addColorStop(0.45, 'rgba(138, 74, 232, 0.28)');
      grad.addColorStop(1, 'rgba(164, 96, 255, 0.48)');

      ctx.strokeStyle = grad;
      ctx.beginPath();
      ctx.moveTo(vanishX + spreadFar, horizonY);
      ctx.lineTo(vanishX + spreadNear, edgeY);
      ctx.stroke();
    }

    // Horizontal depth lines (exponential spacing for authentic 3D perspective)
    const rows = 9;
    for (let r = 0; r < rows; r++) {
      const t = ((r + phase) % rows) / rows;
      const eased = Math.pow(t, 2.05);
      const y = isTop
        ? horizonY - eased * planeHeight
        : horizonY + eased * planeHeight;

      const alpha = 0.08 + eased * 0.42;
      ctx.strokeStyle = `rgba(156, 92, 245, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    ctx.restore();
  }

  function drawPixelStar(s, timeSec) {
    const twinkle = 0.45 + 0.55 * Math.sin(timeSec * s.speed + s.phase);
    const x = Math.round(s.x);
    const y = Math.round(s.y);
    const p = s.size;

    ctx.save();
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = s.color;

    if (s.isCross) {
      // Classic 4-point pixel star
      ctx.fillRect(x - p, y - p, p * 2, p * 2); // center
      ctx.fillRect(x - p * 3, y - Math.floor(p / 2), p * 6, p); // horiz arm
      ctx.fillRect(x - Math.floor(p / 2), y - p * 3, p, p * 6); // vert arm
      // Crisp bright white center pixel
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - Math.floor(p / 2), y - Math.floor(p / 2), p, p);
    } else {
      ctx.fillRect(x, y, p, p);
    }
    ctx.restore();
  }

  function render(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;

    scrollPhase = (scrollPhase + dt * 0.42) % 1;

    // Deep purple space gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, '#130626');
    bgGrad.addColorStop(0.32, '#220b42');
    bgGrad.addColorStop(0.5, '#2b0f52');
    bgGrad.addColorStop(0.68, '#220b42');
    bgGrad.addColorStop(1, '#120524');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle central radial glow behind the cards/window
    const radial = ctx.createRadialGradient(
      width * 0.5,
      height * 0.5,
      20,
      width * 0.5,
      height * 0.5,
      Math.max(width, height) * 0.52
    );
    radial.addColorStop(0, 'rgba(130, 56, 214, 0.24)');
    radial.addColorStop(1, 'rgba(18, 5, 36, 0)');
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, width, height);

    // Ceiling & floor perspective grids
    drawGridPlane(true, scrollPhase);
    drawGridPlane(false, scrollPhase);

    // Twinkling pixel stars
    const timeSec = ts / 1000;
    for (let i = 0; i < stars.length; i++) {
      drawPixelStar(stars[i], timeSec);
    }

    requestAnimationFrame(render);
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(render);
})();
