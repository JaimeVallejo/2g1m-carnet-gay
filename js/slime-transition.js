/**
 * Transición Pixel-Art de "Cola / Baba Morada" (Purple Slime Wipe)
 * Inspirada directamente en la referencia de pantalla verde del usuario:
 * - Resolución virtual pixelada (160x90) escalada con `image-rendering: pixelated`
 * - Paleta exacta de 6 tonos morado/lila/blanco brillante
 * - Borde orgánico con goteos y huecos donde se asoma el fondo
 * - Cubre el 100% en el punto medio, ejecuta el cambio de pantalla y sale por la derecha
 */
window.SlimeTransition = (() => {
  const canvas = document.getElementById('slime-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;

  // Virtual pixel-art resolution for chunky authentic pixels
  const VW = 160;
  const VH = 90;

  // Palette sampled directly from the user's purple slime reference image
  const COL_OUTLINE = [64, 18, 118];    // #401276 dark purple drip crease / outline
  const COL_DEEP    = [102, 34, 173];   // #6622ad solid left body
  const COL_MID     = [143, 47, 219];   // #8f2fdb vibrant purple midtone
  const COL_LIGHT   = [184, 82, 245];   // #b852f5 bright magenta-lilac ridge
  const COL_GLOSS   = [232, 168, 255];  // #e8a8ff glossy rim
  const COL_SPEC    = [252, 232, 255];  // #fce8ff specular pixel highlight

  let isRunning = false;

  // Smooth deterministic 2D noise helper for organic blobs, tendrils & holes
  function hash2(ix, iy, seed) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function smoothstep(t) {
    return t * t * (3 - 2 * t);
  }

  function noise2D(x, y, seed) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = smoothstep(x - ix);
    const fy = smoothstep(y - iy);
    const a = hash2(ix, iy, seed);
    const b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed);
    const d = hash2(ix + 1, iy + 1, seed);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  }

  function fbm(x, y, seed) {
    return (
      noise2D(x, y, seed) * 0.62 +
      noise2D(x * 2.05 + 11.3, y * 2.05 - 5.7, seed + 17) * 0.28 +
      noise2D(x * 4.1 - 3.1, y * 4.1 + 8.2, seed + 31) * 0.1
    );
  }

  function buildSlimeField(seed) {
    // Precompute wave profile, organic holes, and vertical drip grooves once per wipe
    const waveFront = new Float32Array(VH);
    const waveBack = new Float32Array(VH);
    const holeField = new Float32Array(VW * VH);
    const dripField = new Float32Array(VW * VH);

    for (let y = 0; y < VH; y++) {
      const ny = y / VH;
      // Big chunky organic lobes like the reference image
      waveFront[y] =
        Math.sin(ny * Math.PI * 5.2 + seed) * 14 +
        Math.sin(ny * Math.PI * 11.0 - seed * 1.7) * 7 +
        (noise2D(seed * 0.5, ny * 8.5, seed + 3) - 0.5) * 16;

      waveBack[y] =
        Math.sin(ny * Math.PI * 4.7 - seed * 1.3) * 14 +
        Math.cos(ny * Math.PI * 9.5 + seed) * 7 +
        (noise2D(seed * 0.8 + 5, ny * 7.5, seed + 9) - 0.5) * 16;
    }

    for (let y = 0; y < VH; y++) {
      for (let x = 0; x < VW; x++) {
        const idx = y * VW + x;
        // Stretched vertical blobs for dripping goo texture & holes
        holeField[idx] = fbm(x * 0.085, y * 0.075, seed + 41);
        dripField[idx] = fbm(x * 0.12, y * 0.055, seed + 89);
      }
    }

    return { waveFront, waveBack, holeField, dripField };
  }

  function renderFrame(progress, field, imgData, mask) {
    const data = imgData.data;
    const { waveFront, waveBack, holeField, dripField } = field;

    // Two-phase sweep:
    // 0.00 -> 0.47: Front sweeps from x=-28 to x=VW+36 (100% covered at ~0.47..0.53)
    // 0.53 -> 1.00: Back sweeps from x=-36 to x=VW+36 (revealing new screen)
    const frontEase = Math.min(1, progress / 0.48);
    const backEase = Math.max(0, (progress - 0.52) / 0.48);

    const smoothFront = frontEase < 0.5
      ? 2 * frontEase * frontEase
      : 1 - Math.pow(-2 * frontEase + 2, 2) / 2;
    const smoothBack = backEase < 0.5
      ? 2 * backEase * backEase
      : 1 - Math.pow(-2 * backEase + 2, 2) / 2;

    const frontBase = -32 + smoothFront * (VW + 76);
    const backBase = -44 + smoothBack * (VW + 88);

    // Slight downward drip drift during animation
    const dripShift = Math.floor(progress * 10);

    // Pass 1: Determine binary slime occupancy mask (1 = slime, 0 = transparent)
    for (let y = 0; y < VH; y++) {
      const fEdge = frontBase + waveFront[y];
      const bEdge = backBase + waveBack[y];
      const sy = (y - dripShift + VH * 4) % VH;

      for (let x = 0; x < VW; x++) {
        const idx = y * VW + x;
        const dFront = fEdge - x;
        const dBack = x - bEdge;

        if (dFront <= 0 || dBack <= 0) {
          mask[idx] = 0;
          continue;
        }

        // Create organic goo holes near the leading & trailing edges (exact match to Image 5!)
        const nearFront = dFront < 42;
        const nearBack = dBack < 42;
        let isHole = false;

        if (nearFront && dFront > 4) {
          const band = 1 - Math.abs(dFront - 20) / 20; // peak hole density ~20px behind edge
          const hVal = holeField[sy * VW + x];
          if (hVal > 0.72 - band * 0.16) {
            isHole = true;
          }
        }
        if (!isHole && nearBack && dBack > 4) {
          const band = 1 - Math.abs(dBack - 20) / 20;
          const hVal = holeField[sy * VW + x];
          if (hVal > 0.72 - band * 0.16) {
            isHole = true;
          }
        }

        mask[idx] = isHole ? 0 : 1;
      }
    }

    // Pass 2: Pixel-art shading with glossy rims, drip ridges, and dark outlines
    for (let y = 0; y < VH; y++) {
      const fEdge = frontBase + waveFront[y];
      const sy = (y - dripShift + VH * 4) % VH;

      for (let x = 0; x < VW; x++) {
        const idx = y * VW + x;
        const p = idx * 4;

        if (!mask[idx]) {
          data[p + 3] = 0;
          continue;
        }

        // Check neighbors for edges (right/bottom edges get bright rim & crisp dark outline)
        const rightEmpty = x + 1 < VW && !mask[idx + 1];
        const leftEmpty = x - 1 >= 0 && !mask[idx - 1];
        const upEmpty = y - 1 >= 0 && !mask[idx - VW];
        const downEmpty = y + 1 < VH && !mask[idx + VW];

        const right2Empty = x + 2 < VW && !mask[idx + 2];
        const right3Empty = x + 3 < VW && !mask[idx + 3];
        const down2Empty = y + 2 < VH && !mask[idx + VW * 2];

        const distFront = fEdge - x;
        const drip = dripField[sy * VW + x];

        let col = COL_MID;

        if (rightEmpty || downEmpty || upEmpty || leftEmpty) {
          // Crisp dark purple pixel outline on outer rim & around holes
          col = COL_OUTLINE;
        } else if (right2Empty || (down2Empty && drip > 0.45)) {
          // Bright glossy rim just inside the right/bottom edge (matches Image 5!)
          col = (drip > 0.56) ? COL_SPEC : COL_GLOSS;
        } else if (right3Empty || distFront < 9) {
          col = COL_LIGHT;
        } else if (distFront > 68 && drip < 0.54) {
          // Deeper solid purple mass further back on the left
          col = COL_DEEP;
        } else {
          // Sculpted internal goo ripples & vertical drips
          if (drip > 0.72) {
            col = COL_GLOSS;
          } else if (drip > 0.6) {
            col = COL_LIGHT;
          } else if (drip < 0.34) {
            col = COL_OUTLINE;
          } else if (drip < 0.45) {
            col = COL_DEEP;
          } else {
            col = COL_MID;
          }
        }

        data[p] = col[0];
        data[p + 1] = col[1];
        data[p + 2] = col[2];
        data[p + 3] = 255;
      }
    }

    ctx.putImageData(imgData, 0, 0);
  }

  function play(onMidpoint, durationMs = 920) {
    if (!canvas || !ctx) {
      if (typeof onMidpoint === 'function') onMidpoint();
      return Promise.resolve();
    }

    if (isRunning) {
      return Promise.resolve();
    }

    isRunning = true;
    canvas.width = VW;
    canvas.height = VH;
    canvas.classList.add('is-active');

    if (window.SFX) window.SFX.slime();

    const seed = Math.floor(Math.random() * 9999) + 1;
    const field = buildSlimeField(seed);
    const imgData = ctx.createImageData(VW, VH);
    const mask = new Uint8Array(VW * VH);

    let midpointFired = false;
    const startTime = performance.now();

    return new Promise((resolve) => {
      function step(now) {
        const progress = Math.min(1, (now - startTime) / durationMs);

        renderFrame(progress, field, imgData, mask);

        if (!midpointFired && progress >= 0.49) {
          midpointFired = true;
          if (typeof onMidpoint === 'function') {
            onMidpoint();
          }
        }

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, VW, VH);
          canvas.classList.remove('is-active');
          isRunning = false;
          resolve();
        }
      }

      requestAnimationFrame(step);
    });
  }

  return {
    play,
    isRunning: () => isRunning,
  };
})();
