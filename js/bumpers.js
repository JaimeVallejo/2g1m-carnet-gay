/**
 * Cortinillas animadas en código (ultra-livianas, 0 espacios negros):
 * 1. Intro (inspirada en "0001 ENTRADA Episodios 2025.mp4"):
 *    Conteo 4-3-2-1 pixelado -> explosión morada -> despegue Cohete 2G1M en nubes -> túnel estelar + Logo 2 Gays 1 Multiverso
 * 2. Outro / Calculando puntaje (inspirada en "0008 Redes Podcast.mp4"):
 *    Túnel arcoíris pixelado concéntrico -> ventana retro con botones SUBSCRIBE/LIKE/♥ + joystick
 *    -> escribe @MULTIVERSOLGBT (TikTok/FB) y @MULTIVERSOGAY (Instagram) mientras calcula el Carnet
 */
window.Bumpers = (() => {
  /* ==================== INTRO ANIMATION ==================== */
  function playIntro(onComplete) {
    const screen = document.getElementById('screen-intro');
    const canvas = document.getElementById('intro-canvas');
    const countdownBox = document.getElementById('intro-countdown');
    const countdownNum = document.getElementById('intro-count-num');
    const rocketEl = document.getElementById('intro-rocket');
    const logoWrap = document.getElementById('intro-logo-wrap');
    const skipBtn = document.getElementById('btn-skip-intro');

    if (!screen || !canvas) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    const ctx = canvas.getContext('2d');
    const VW = 160;
    const VH = 90;
    canvas.width = VW;
    canvas.height = VH;

    // Reset DOM states
    screen.classList.add('screen--active');
    countdownBox.className = 'intro-countdown is-visible';
    rocketEl.className = 'intro-rocket';
    logoWrap.className = 'intro-logo-wrap';

    // Precompute decorative pixel squares & hyperspace stars
    const bgBlocks = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 19 + 7) % VW,
      y: 8 + ((i * 23) % 44),
      s: 3 + (i % 4) * 2,
      speed: 0.3 + (i % 5) * 0.14,
      bright: i % 3 === 0,
    }));

    const warpStars = Array.from({ length: 68 }, (_, i) => {
      const angle = (i / 68) * Math.PI * 2 + (i % 7) * 0.13;
      return {
        angle,
        dist: 4 + (i % 15) * 5,
        speed: 38 + (i % 5) * 14,
        color: i % 3 === 0 ? '#ffe86b' : i % 2 === 0 ? '#ff8ad4' : '#ffffff',
      };
    });

    const fireClouds = Array.from({ length: 28 }, (_, i) => ({
      x: (i % 2 === 0 ? 4 + (i * 9) % 34 : VW - 38 + (i * 11) % 34),
      y: (i * 17) % VH,
      r: 8 + (i % 4) * 4,
      speed: 24 + (i % 4) * 9,
    }));

    let finished = false;
    let rafId = null;
    let lastStage = '';
    const startTs = performance.now();
    const TOTAL_MS = 4900;

    function finish(skipped = false) {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      skipBtn.removeEventListener('click', onSkip);
      window.removeEventListener('keydown', onKeySkip);

      if (skipped && window.SFX) window.SFX.click();
      if (typeof onComplete === 'function') {
        onComplete(skipped);
      }
    }

    function onSkip() {
      finish(true);
    }

    function onKeySkip(e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        finish(true);
      }
    }

    skipBtn.addEventListener('click', onSkip);
    window.addEventListener('keydown', onKeySkip);

    function drawCountdownBg(elapsed) {
      // Deep purple gradient
      const g = ctx.createLinearGradient(0, 0, 0, VH);
      g.addColorStop(0, '#330c54');
      g.addColorStop(0.5, '#1d0733');
      g.addColorStop(1, '#120421');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VW, VH);

      // Pixel cluster blocks across top half (matches video 00:00–00:03)
      for (const b of bgBlocks) {
        const bx = Math.floor((b.x + elapsed * 0.012 * b.speed) % VW);
        ctx.fillStyle = b.bright ? 'rgba(148, 72, 224, 0.42)' : 'rgba(92, 34, 158, 0.55)';
        ctx.fillRect(bx, b.y, b.s, b.s);
      }
    }

    function drawPurpleBurst(t) {
      // t in [0, 1] — purple pixel splash expanding from center (00:03.5–00:04.5)
      ctx.fillStyle = '#19062e';
      ctx.fillRect(0, 0, VW, VH);

      const cx = VW / 2;
      const cy = VH / 2;
      const maxR = t * 115;

      for (let y = 0; y < VH; y++) {
        for (let x = 0; x < VW; x++) {
          const dx = x - cx;
          const dy = y - cy;
          const dist = Math.hypot(dx, dy);
          const ang = Math.atan2(dy, dx);
          const lobe = Math.sin(ang * 7 + t * 5) * 14 + Math.cos(ang * 11 - t * 3) * 8;
          const edge = maxR + lobe;
          if (dist < edge) {
            const innerHole = t > 0.55 ? (t - 0.55) * 170 + lobe * 0.65 : -10;
            if (dist < innerHole) {
              ctx.fillStyle = '#140524';
            } else if (edge - dist < 5) {
              ctx.fillStyle = '#f0a6ff';
            } else if (edge - dist < 14) {
              ctx.fillStyle = '#c454ff';
            } else {
              ctx.fillStyle = '#922ee0';
            }
            ctx.fillRect(x, y, 1, 1);
          }
        }
      }
    }

    function drawRocketClouds(t) {
      // Fiery orange/gold sky + pixel clouds rushing downward (00:05.0–00:06.2)
      const g = ctx.createLinearGradient(0, 0, 0, VH);
      g.addColorStop(0, '#ff8c1a');
      g.addColorStop(0.5, '#ff6a00');
      g.addColorStop(1, '#d9381e');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, VW, VH);

      // Central sun glow
      ctx.fillStyle = 'rgba(255, 240, 128, 0.45)';
      ctx.beginPath();
      ctx.arc(VW / 2, VH / 2, 24 + Math.sin(t * 14) * 3, 0, Math.PI * 2);
      ctx.fill();

      // Pixelated rushing clouds on left & right edges
      for (const c of fireClouds) {
        const cy = Math.floor((c.y + t * c.speed * 2.5) % (VH + 20)) - 10;
        ctx.fillStyle = '#ffae2b';
        ctx.fillRect(Math.floor(c.x - c.r), Math.floor(cy - c.r * 0.7), c.r * 2, c.r * 1.4);
        ctx.fillStyle = '#ffd659';
        ctx.fillRect(Math.floor(c.x - c.r * 0.6), Math.floor(cy - c.r * 0.4), c.r * 1.2, c.r * 0.8);
      }

      // Neon green burst right as rocket exits (matches 00:06.0)
      if (t > 0.72) {
        const bt = (t - 0.72) / 0.28;
        ctx.fillStyle = `rgba(82, 255, 138, ${(1 - bt * 0.4).toFixed(2)})`;
        const rad = Math.floor(bt * 46);
        ctx.fillRect(VW / 2 - rad, VH / 2 - rad, rad * 2, rad * 2);
      }
    }

    function drawHyperspace(t) {
      // Deep synthwave star tunnel with magenta horizon bar (matches 00:07.0–00:08.5)
      ctx.fillStyle = '#0d041c';
      ctx.fillRect(0, 0, VW, VH);

      // Magenta glowing horizon stripe
      const band = ctx.createLinearGradient(0, VH * 0.28, 0, VH * 0.72);
      band.addColorStop(0, 'rgba(130, 32, 196, 0)');
      band.addColorStop(0.45, 'rgba(186, 46, 178, 0.42)');
      band.addColorStop(0.5, 'rgba(255, 130, 224, 0.75)');
      band.addColorStop(0.55, 'rgba(186, 46, 178, 0.42)');
      band.addColorStop(1, 'rgba(130, 32, 196, 0)');
      ctx.fillStyle = band;
      ctx.fillRect(0, Math.floor(VH * 0.25), VW, Math.floor(VH * 0.5));

      // Streaming radial pixel dots
      const cx = VW / 2;
      const cy = VH / 2;
      for (const s of warpStars) {
        const d = ((s.dist + t * s.speed) % 92) + 4;
        const px = Math.floor(cx + Math.cos(s.angle) * d * 1.45);
        const py = Math.floor(cy + Math.sin(s.angle) * d * 0.88);
        const sz = d > 42 ? 2 : 1;
        ctx.fillStyle = s.color;
        ctx.fillRect(px, py, sz, sz);
      }
    }

    function tick(now) {
      if (finished) return;
      const elapsed = now - startTs;

      if (elapsed < 1850) {
        // Stage 1: Countdown 4 -> 3 -> 2 -> 1
        drawCountdownBg(elapsed);
        let stage = '4';
        if (elapsed >= 1380) stage = '1';
        else if (elapsed >= 920) stage = '2';
        else if (elapsed >= 460) stage = '3';

        if (stage !== lastStage) {
          lastStage = stage;
          countdownNum.textContent = stage;
          countdownBox.className = `intro-countdown is-visible is-step-${stage}`;
          if (window.SFX) window.SFX.select();
        }
      } else if (elapsed < 2350) {
        // Stage 2: Purple splash burst
        if (lastStage !== 'splash') {
          lastStage = 'splash';
          countdownBox.className = 'intro-countdown';
          if (window.SFX) window.SFX.slime();
        }
        drawPurpleBurst((elapsed - 1850) / 500);
      } else if (elapsed < 3250) {
        // Stage 3: Rocket launch through fiery pixel clouds
        if (lastStage !== 'rocket') {
          lastStage = 'rocket';
          rocketEl.className = 'intro-rocket is-launching';
          if (window.SFX) window.SFX.click();
        }
        drawRocketClouds((elapsed - 2350) / 900);
      } else if (elapsed < TOTAL_MS) {
        // Stage 4: Hyperspace + 2 Gays 1 Multiverso Logo Reveal
        if (lastStage !== 'logo') {
          lastStage = 'logo';
          rocketEl.className = 'intro-rocket';
          logoWrap.className = 'intro-logo-wrap is-revealed';
          if (window.SFX) window.SFX.correct();
        }
        drawHyperspace((elapsed - 3250) / 1000);
      } else {
        finish(false);
        return;
      }

      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  /* ==================== OUTRO / CALCULATING SCORE ANIMATION ==================== */
  function playOutro(onComplete) {
    const screen = document.getElementById('screen-outro');
    const canvas = document.getElementById('outro-rainbow-canvas');
    const iconsEl = document.getElementById('outro-social-icons');
    const handleEl = document.getElementById('outro-handle-text');
    const progressFill = document.getElementById('outro-progress-fill');
    const progressPct = document.getElementById('outro-progress-pct');
    const skipBtn = document.getElementById('btn-skip-outro');

    if (!screen || !canvas) {
      if (typeof onComplete === 'function') onComplete();
      return;
    }

    const ctx = canvas.getContext('2d');
    const VW = 96;
    const VH = 54;
    canvas.width = VW;
    canvas.height = VH;

    // Classic chunky 8-bit rainbow band palette matching "0008 Redes Podcast.mp4"
    const RAINBOW = [
      '#e52521', // red
      '#ff8c00', // orange
      '#ffe119', // yellow
      '#1cb042', // green
      '#2864e8', // blue
      '#8f2be0', // purple
      '#ff4db8', // pink
    ];

    const TIKTOK_FB_ICONS = `
      <span class="social-px-badge social-px-badge--tt" title="TikTok">
        <svg class="pixel-svg" viewBox="0 0 14 14" width="32" height="32" aria-hidden="true">
          <rect width="14" height="14" fill="#141022"/>
          <path d="M8 2h2v2h2v2h-2v4H9v2H5v-1H4V8h1V7h3V2z" fill="#25f4ee"/>
          <path d="M9 3h2v2h1v1h-2v4H9v2H6v-1H5V8h2v2h1V3z" fill="#fe2c55"/>
          <path d="M8 3h1v7H6V9h1V8h1V3z" fill="#ffffff"/>
        </svg>
      </span>
      <span class="social-px-badge social-px-badge--fb" title="Facebook">
        <svg class="pixel-svg" viewBox="0 0 14 14" width="32" height="32" aria-hidden="true">
          <rect width="14" height="14" fill="#274c9c"/>
          <path d="M8 3h3v2H9v2h2v2H9v5H7V9H5V7h2V5h1z" fill="#ffffff"/>
        </svg>
      </span>
    `;

    const IG_ICON = `
      <span class="social-px-badge social-px-badge--ig" title="Instagram">
        <svg class="pixel-svg" viewBox="0 0 14 14" width="34" height="34" aria-hidden="true">
          <rect width="14" height="14" fill="#d92b7a"/>
          <rect x="0" y="9" width="14" height="5" fill="#ff962e"/>
          <rect x="2" y="2" width="10" height="10" fill="none" stroke="#ffffff" stroke-width="1.5"/>
          <rect x="5" y="5" width="4" height="4" fill="none" stroke="#ffffff" stroke-width="1.5"/>
          <rect x="9" y="3" width="2" height="2" fill="#ffe86b"/>
        </svg>
      </span>
    `;

    screen.classList.add('screen--active');
    iconsEl.innerHTML = TIKTOK_FB_ICONS;
    handleEl.textContent = '';
    progressFill.style.width = '0%';
    progressPct.textContent = '0%';

    let finished = false;
    let rafId = null;
    let currentPhase = 0;
    let lastCharCount = -1;
    const startTs = performance.now();
    const TOTAL_MS = 4600;

    function finish(skipped = false) {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      skipBtn.removeEventListener('click', onSkip);
      window.removeEventListener('keydown', onKeySkip);
      if (skipped && window.SFX) window.SFX.click();
      if (typeof onComplete === 'function') {
        onComplete(skipped);
      }
    }

    function onSkip() {
      finish(true);
    }

    function onKeySkip(e) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        finish(true);
      }
    }

    skipBtn.addEventListener('click', onSkip);
    window.addEventListener('keydown', onKeySkip);

    function drawRainbowRings(elapsedSec) {
      const cx = VW / 2;
      const cy = VH + 6;
      const bandWidth = 8.5;
      const phaseOffset = elapsedSec * 15;

      for (let y = 0; y < VH; y++) {
        for (let x = 0; x < VW; x++) {
          const dist = Math.hypot(x - cx, (y - cy) * 1.15);
          const bandIndex = Math.floor((dist - phaseOffset) / bandWidth);
          const safeIdx = ((bandIndex % RAINBOW.length) + RAINBOW.length) % RAINBOW.length;
          ctx.fillStyle = RAINBOW[safeIdx];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }

    function tick(now) {
      if (finished) return;
      const elapsed = now - startTs;
      const progress = Math.min(1, elapsed / TOTAL_MS);

      drawRainbowRings(elapsed / 1000);

      const pct = Math.floor(progress * 100);
      progressFill.style.width = `${pct}%`;
      progressPct.textContent = `${pct}%`;

      if (elapsed < 2250) {
        // Phase 1: TikTok + Facebook -> @MULTIVERSOLGBT
        const target = '@MULTIVERSOLGBT';
        if (currentPhase !== 1) {
          currentPhase = 1;
          lastCharCount = -1;
          iconsEl.innerHTML = TIKTOK_FB_ICONS;
        }
        const chars = Math.min(target.length, Math.floor((elapsed / 1150) * target.length) + 1);
        if (chars !== lastCharCount) {
          lastCharCount = chars;
          handleEl.textContent = target.slice(0, chars);
        }
      } else {
        // Phase 2: Instagram -> @MULTIVERSOGAY
        const target = '@MULTIVERSOGAY';
        if (currentPhase !== 2) {
          currentPhase = 2;
          lastCharCount = -1;
          iconsEl.innerHTML = IG_ICON;
          if (window.SFX) window.SFX.select();
        }
        const localElapsed = elapsed - 2250;
        const chars = Math.min(target.length, Math.floor((localElapsed / 1050) * target.length) + 1);
        if (chars !== lastCharCount) {
          lastCharCount = chars;
          handleEl.textContent = target.slice(0, chars);
        }
      }

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        finish(false);
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  return {
    playIntro,
    playOutro,
  };
})();
