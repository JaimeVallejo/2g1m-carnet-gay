/**
 * Generador descargable del "Carnet Gay • Oficial" en PNG estilo Pixel Art
 */
window.CarnetExporter = (() => {
  function drawPixelText(ctx, text, x, y, font, color, align = 'left') {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.fillText(text, x, y);
  }

  function download({ name, rank, scoreText, folio, approved, avatarImgEl }) {
    const W = 900;
    const H = 540;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    // Deep synthwave backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#180833');
    bgGrad.addColorStop(0.5, '#2b1054');
    bgGrad.addColorStop(1, '#140628');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Subtle pixel grid lines
    ctx.strokeStyle = 'rgba(164, 96, 255, 0.22)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= W; x += 45) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 45) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Outer card shadow & frame
    const cx = 74;
    const cy = 56;
    const cw = W - 148;
    const ch = H - 112;

    ctx.fillStyle = 'rgba(10, 3, 24, 0.65)';
    ctx.fillRect(cx + 12, cy + 12, cw, ch);

    ctx.fillStyle = '#18102c';
    ctx.fillRect(cx - 6, cy - 6, cw + 12, ch + 12);

    ctx.fillStyle = '#f0eef9';
    ctx.fillRect(cx, cy, cw, ch);

    // Header purple gradient bar
    const headGrad = ctx.createLinearGradient(cx, cy, cx + cw, cy);
    headGrad.addColorStop(0, '#5a3187');
    headGrad.addColorStop(1, '#9458c4');
    ctx.fillStyle = headGrad;
    ctx.fillRect(cx, cy, cw, 64);

    ctx.fillStyle = '#18102c';
    ctx.fillRect(cx, cy + 64, cw, 5);

    drawPixelText(ctx, 'CARNET GAY • OFICIAL', cx + 26, cy + 42, 'bold 26px "Chakra Petch", sans-serif', '#ffffff');
    drawPixelText(ctx, folio, cx + cw - 26, cy + 41, 'bold 20px monospace', '#ffe86b', 'right');

    // Avatar box
    const ax = cx + 32;
    const ay = cy + 96;
    const aw = 210;
    const ah = 228;

    ctx.fillStyle = '#241840';
    ctx.fillRect(ax - 5, ay - 5, aw + 10, ah + 10);
    ctx.fillStyle = '#d3d0e6';
    ctx.fillRect(ax, ay, aw, ah);

    if (avatarImgEl && avatarImgEl.complete && avatarImgEl.naturalWidth > 0) {
      ctx.drawImage(avatarImgEl, ax, ay, aw, ah);
    }

    // Info fields
    const fx = ax + aw + 36;
    drawPixelText(ctx, 'TITULAR ACREDITADE', fx, ay + 24, 'bold 16px monospace', '#6a6091');
    drawPixelText(ctx, (name || 'INVITADE VIP').toUpperCase(), fx, ay + 66, 'bold 36px "Chakra Petch", sans-serif', '#1f133b');

    drawPixelText(ctx, 'RANGO CULTURAL LATAM', fx, ay + 114, 'bold 16px monospace', '#6a6091');
    drawPixelText(ctx, rank.toUpperCase(), fx, ay + 150, 'bold 26px "Chakra Petch", sans-serif', '#7026a8');

    drawPixelText(ctx, 'PUNTAJE DE TRIVIA', fx, ay + 196, 'bold 16px monospace', '#6a6091');
    drawPixelText(ctx, scoreText, fx, ay + 230, 'bold 28px monospace', '#241840');

    // Stamp badge
    ctx.save();
    ctx.translate(cx + cw - 125, ay + 204);
    ctx.rotate(-0.08);
    ctx.fillStyle = approved ? 'rgba(57, 255, 136, 0.22)' : 'rgba(251, 146, 60, 0.22)';
    ctx.fillRect(-84, -26, 168, 52);
    ctx.strokeStyle = approved ? '#168a4b' : '#c2410c';
    ctx.lineWidth = 4;
    ctx.strokeRect(-84, -26, 168, 52);
    drawPixelText(
      ctx,
      approved ? 'APROBADO' : 'EN PRÁCTICA',
      0,
      9,
      'bold 20px monospace',
      approved ? '#12703d' : '#9a3412',
      'center'
    );
    ctx.restore();

    // Footer text with Podcast socials
    drawPixelText(
      ctx,
      '2 GAYS 1 MULTIVERSO • @MULTIVERSOLGBT • @MULTIVERSOGAY',
      cx + cw / 2,
      cy + ch - 34,
      'bold 14px monospace',
      '#5c4c87',
      'center'
    );

    // Rainbow strip at bottom of card
    const rainbow = ['#ff3355', '#ff962e', '#ffe24a', '#3be07b', '#3fa4ff', '#9b51e0'];
    const segW = cw / rainbow.length;
    ctx.fillStyle = '#18102c';
    ctx.fillRect(cx, cy + ch - 22, cw, 4);
    rainbow.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(cx + i * segW, cy + ch - 18, segW + 1, 18);
    });

    try {
      const link = document.createElement('a');
      link.download = `carnet-gay-${(name || 'oficial').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      // Fallback if browser blocks toDataURL on local file:// tainted canvas
      alert(
        'Para descargar el PNG con foto de avatar, abre el proyecto desde un servidor local (por ejemplo: python3 -m http.server). ¡Mientras tanto puedes tomar captura directa de tu Carnet!'
      );
    }
  }

  return { download };
})();
