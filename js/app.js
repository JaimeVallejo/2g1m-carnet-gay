/**
 * Motor principal de Carnet Gay • Trivia LGBT+ LATAM
 * - Selecciona hasta 10 preguntas aleatorias sin repetir de window.QUESTION_BANK
 * - Soporta navegación con teclado (◀ ▶, 1-4, ENTER), mouse y táctil
 * - Aplica la transición pixel-art de cola/baba morada entre pantallas y preguntas
 */
(() => {
  const CONFIG = Object.assign(
    {
      questionsPerGame: 10,
      maxLives: 3,
      endOnZeroLives: false,
      shuffleQuestions: true,
      shuffleOptions: true,
    },
    window.QUIZ_CONFIG || {}
  );

  const BANK = Array.isArray(window.QUESTION_BANK) ? window.QUESTION_BANK : [];
  const AVATARS = Array.isArray(window.CARNET_AVATARS) ? window.CARNET_AVATARS : [];

  // DOM References
  const screens = {
    intro: document.getElementById('screen-intro'),
    start: document.getElementById('screen-start'),
    trivia: document.getElementById('screen-trivia'),
    outro: document.getElementById('screen-outro'),
    result: document.getElementById('screen-result'),
  };

  const btnHome = document.getElementById('btn-home');
  const btnReplayIntro = document.getElementById('btn-replay-intro');
  const btnSound = document.getElementById('btn-sound');
  const soundLabel = document.getElementById('sound-label');
  const btnStart = document.getElementById('btn-start');
  const metaRoundCount = document.getElementById('meta-round-count');
  const winToast = document.getElementById('win-toast');

  const questionTextEl = document.getElementById('question-text');
  const questionSubtitleEl = document.getElementById('question-subtitle');
  const questionProgressEl = document.getElementById('question-progress');
  const cardsGridEl = document.getElementById('cards-grid');

  const feedbackBarEl = document.getElementById('feedback-bar');
  const feedbackTagEl = document.getElementById('feedback-tag');
  const feedbackTextEl = document.getElementById('feedback-text');
  const btnNext = document.getElementById('btn-next');

  const btnPrevCard = document.getElementById('btn-prev-card');
  const btnNextCard = document.getElementById('btn-next-card');
  const btnConfirm = document.getElementById('btn-confirm');
  const hudConfirmLabel = document.getElementById('hud-confirm-label');
  const hudHeartsEl = document.getElementById('hud-hearts');
  const hudStarsEl = document.getElementById('hud-stars');

  // Result DOM
  const resultBadgeEl = document.getElementById('result-badge');
  const resultTitleEl = document.getElementById('result-title');
  const resultMessageEl = document.getElementById('result-message');
  const statCorrectEl = document.getElementById('stat-correct');
  const statAccuracyEl = document.getElementById('stat-accuracy');
  const statLivesEl = document.getElementById('stat-lives');
  const carnetFolioEl = document.getElementById('carnet-folio');
  const carnetAvatarImgEl = document.getElementById('carnet-avatar-img');
  const carnetNameDisplayEl = document.getElementById('carnet-name-display');
  const carnetRankDisplayEl = document.getElementById('carnet-rank-display');
  const carnetScoreDisplayEl = document.getElementById('carnet-score-display');
  const carnetStampEl = document.getElementById('carnet-stamp');
  const inputPlayerName = document.getElementById('input-player-name');
  const avatarPickerEl = document.getElementById('avatar-picker');
  const btnDownloadCarnet = document.getElementById('btn-download-carnet');
  const btnReplay = document.getElementById('btn-replay');

  // Game State
  let currentScreen = 'intro';
  let roundQuestions = [];
  let currentIndex = 0;
  let focusedCard = 0;
  let hasAnswered = false;
  let score = 0;
  let lives = CONFIG.maxLives;
  let currentFolio = '#LATAM-001';
  let currentRank = 'ÍCONO QUEER LATAM';
  let currentApproved = true;
  // Track recently seen question IDs so consecutive games prioritize fresh random questions!
  let seenQuestionIds = new Set();

  // ==================== HELPERS ====================

  function shuffleArray(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function showScreen(name) {
    currentScreen = name;
    Object.keys(screens).forEach((key) => {
      if (screens[key]) {
        screens[key].classList.toggle('screen--active', key === name);
      }
    });
    const isBumper = name === 'intro' || name === 'outro';
    btnHome.classList.toggle('hidden', name === 'start' || isBumper);
    if (btnReplayIntro) {
      btnReplayIntro.classList.toggle('hidden', name !== 'start');
    }
  }

  function createHeartSVG(filled) {
    const fillMain = filled ? '#ff3b7f' : '#3a3254';
    const fillDark = filled ? '#c41958' : '#251e3b';
    const shine = filled ? '#ffbdd5' : '#524973';
    return `
      <svg class="pixel-svg hud-heart" viewBox="0 0 13 11" width="26" height="22" aria-hidden="true">
        <path d="M2 0h3v1h1v1h1V1h1V0h3v1h1v1h1v3h-1v1h-1v1h-1v1H9v1H8v1H7v1H6v-1H5V9H4V8H3V7H2V6H1V5H0V2h1V1h1z" fill="#160c28"/>
        <path d="M2 1h3v1h1v1h1V2h1V1h3v1h1v3h-1v1h-1v1H9v1H8v1H7v1H6V9H5V8H4V7H3V6H2V5H1V2h1z" fill="${fillMain}"/>
        <path d="M11 3h1v2h-1v1h-1v1H9v1H8v1H7v1H6V9h1V8h1V7h1V6h1V5h1z" fill="${fillDark}"/>
        <rect x="2" y="2" width="2" height="1" fill="${shine}"/>
        <rect x="2" y="3" width="1" height="1" fill="${shine}"/>
      </svg>
    `;
  }

  function createStarSVG(earned) {
    const fillMain = earned ? '#ffd23f' : '#6c688c';
    const fillTop = earned ? '#fff3a1' : '#a4a0c4';
    const fillShadow = earned ? '#d98218' : '#433e63';
    return `
      <svg class="pixel-svg hud-star ${earned ? 'is-earned' : ''}" viewBox="0 0 15 14" width="26" height="24" aria-hidden="true">
        <path d="M6 0h3v3h1v2h5v3h-2v1h-1v2h1v3h-3v-1H8v-1H7v1H5v1H2v-3h1V9H2V8H0V5h5V3h1z" fill="#160c28"/>
        <path d="M7 1h1v3h1v2h5v1h-2v1h-1v3h1v2h-2v-1H8v-1H7v1H5v1H3v-2h1V8H3V7H1V6h5V4h1z" fill="${fillMain}"/>
        <rect x="7" y="2" width="1" height="3" fill="${fillTop}"/>
        <rect x="3" y="6" width="3" height="1" fill="${fillTop}"/>
        <rect x="8" y="9" width="2" height="2" fill="${fillShadow}"/>
        <rect x="10" y="11" width="1" height="1" fill="${fillShadow}"/>
      </svg>
    `;
  }

  function createSparkleSVG() {
    return `
      <svg class="pixel-svg sparkle-star" viewBox="0 0 9 9" aria-hidden="true">
        <rect x="4" y="0" width="1" height="9" fill="#ffe86b"/>
        <rect x="0" y="4" width="9" height="1" fill="#ffe86b"/>
        <rect x="3" y="3" width="3" height="3" fill="#fff7cc"/>
        <rect x="4" y="4" width="1" height="1" fill="#ffffff"/>
      </svg>
    `;
  }

  // ==================== HUD RENDERING ====================

  function renderHUD(lostHeartIndex = -1) {
    // Hearts
    let heartsHTML = '';
    for (let i = 0; i < CONFIG.maxLives; i++) {
      heartsHTML += createHeartSVG(i < lives);
    }
    hudHeartsEl.innerHTML = heartsHTML;
    if (lostHeartIndex >= 0 && hudHeartsEl.children[lostHeartIndex]) {
      hudHeartsEl.children[lostHeartIndex].classList.add('is-lost');
    }

    // Stars (min 4 stars displayed like reference, or matches question count up to 10)
    const starSlots = Math.max(4, roundQuestions.length);
    const earnedStars =
      roundQuestions.length > 0
        ? Math.round((score / roundQuestions.length) * starSlots)
        : 0;
    let starsHTML = '';
    for (let i = 0; i < starSlots; i++) {
      starsHTML += createStarSVG(i < earnedStars);
    }
    hudStarsEl.innerHTML = starsHTML;
  }

  // ==================== QUESTION RENDERING ====================

  function renderQuestion() {
    const q = roundQuestions[currentIndex];
    if (!q) return;

    hasAnswered = false;
    focusedCard = 0;

    questionTextEl.textContent = q.question;
    questionSubtitleEl.textContent = q.category || 'SELECCIÓN DE PERSONAJE • TRIVIA';
    questionProgressEl.textContent = `${pad2(currentIndex + 1)} / ${pad2(roundQuestions.length)}`;

    feedbackBarEl.classList.add('hidden');
    hudConfirmLabel.textContent = 'CONFIRMAR';

    cardsGridEl.innerHTML = '';

    q.options.forEach((opt, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'trivia-card';
      card.dataset.index = String(idx);
      card.setAttribute('role', 'radio');
      card.setAttribute('aria-checked', 'false');

      card.innerHTML = `
        <div class="card-status-pill" aria-hidden="true">✓ RESPUESTA CORRECTA</div>
        <div class="card-num-badge">${pad2(idx + 1)}</div>
        <div class="card-frame">
          <div class="card-art-wrap">
            <img class="card-art-img" src="${opt.image}" alt="${opt.label}" loading="eager" />
          </div>
          <div class="card-ribbon">SELECTED / CORRECTA</div>
          <div class="card-label-wrap">
            <span class="card-label ${opt.label.length > 34 ? 'card-label--compact' : ''}">${opt.label}</span>
          </div>
        </div>
        <div class="card-under-dashes" aria-hidden="true"></div>
        <div class="card-sparkles" aria-hidden="true">
          ${createSparkleSVG()}${createSparkleSVG()}${createSparkleSVG()}${createSparkleSVG()}
        </div>
      `;

      card.addEventListener('mouseenter', () => {
        if (hasAnswered) return;
        setFocusedCard(idx, false);
      });

      card.addEventListener('click', () => {
        if (hasAnswered || window.SlimeTransition.isRunning()) return;
        setFocusedCard(idx, false);
        submitAnswer(idx);
      });

      cardsGridEl.appendChild(card);
    });

    setFocusedCard(0, false);
    renderHUD();
  }

  function setFocusedCard(idx, playSound = true) {
    const cards = Array.from(cardsGridEl.querySelectorAll('.trivia-card'));
    if (!cards.length) return;
    focusedCard = (idx + cards.length) % cards.length;
    cards.forEach((c, i) => {
      c.classList.toggle('is-focused', i === focusedCard);
    });
    if (playSound && window.SFX) window.SFX.select();
  }

  function submitAnswer(selectedIdx) {
    if (hasAnswered) return;
    hasAnswered = true;

    const q = roundQuestions[currentIndex];
    const selectedOpt = q.options[selectedIdx];
    const correctIdx = q.options.findIndex((o) => o.correct);
    const cards = Array.from(cardsGridEl.querySelectorAll('.trivia-card'));

    cards.forEach((card, i) => {
      card.classList.add('is-locked');
      card.classList.remove('is-focused');
      card.setAttribute('aria-checked', i === selectedIdx ? 'true' : 'false');

      const pill = card.querySelector('.card-status-pill');
      const ribbon = card.querySelector('.card-ribbon');

      if (i === correctIdx) {
        card.classList.add('is-correct');
        pill.textContent = '✓ RESPUESTA CORRECTA';
        pill.classList.remove('is-wrong');
        ribbon.textContent = i === selectedIdx ? 'SELECTED / CORRECTA' : 'RESPUESTA CORRECTA';
        ribbon.classList.remove('is-wrong');
      } else if (i === selectedIdx && !selectedOpt.correct) {
        card.classList.add('is-wrong');
        pill.textContent = '✕ INCORRECTA';
        pill.classList.add('is-wrong');
        ribbon.textContent = 'INCORRECTA';
        ribbon.classList.add('is-wrong');
      } else {
        card.classList.add('is-dimmed');
      }
    });

    let lostHeartIdx = -1;
    if (selectedOpt.correct) {
      score += 1;
      if (window.SFX) window.SFX.correct();
      feedbackTagEl.textContent = '✓ ¡EXACTO!';
      feedbackTagEl.classList.remove('is-wrong');
    } else {
      lives = Math.max(0, lives - 1);
      lostHeartIdx = lives;
      if (window.SFX) window.SFX.wrong();
      feedbackTagEl.textContent = '✕ CASI...';
      feedbackTagEl.classList.add('is-wrong');
    }

    renderHUD(lostHeartIdx);

    // Show cultural explanation & Next button (always completes all 10 questions unless endOnZeroLives is true)
    const outOfLives = CONFIG.endOnZeroLives && lives <= 0;
    const isLast = currentIndex >= roundQuestions.length - 1 || outOfLives;
    feedbackTextEl.textContent =
      q.explanation ||
      (selectedOpt.correct
        ? '¡Respuesta correcta! Sigues sumando puntos para tu Carnet Gay.'
        : 'Esa no era, pero ya sabes cuál es para la próxima.');
    btnNext.innerHTML = isLast
      ? 'VER MI CARNET <span aria-hidden="true">★</span>'
      : 'SIGUIENTE <span aria-hidden="true">▶</span>';
    hudConfirmLabel.textContent = isLast ? 'VER CARNET' : 'SIGUIENTE';

    feedbackBarEl.classList.remove('hidden');
  }

  function advanceNext() {
    if (!hasAnswered || window.SlimeTransition.isRunning()) return;
    if (window.SFX) window.SFX.click();

    const outOfLives = CONFIG.endOnZeroLives && lives <= 0;
    const isLast = currentIndex >= roundQuestions.length - 1;

    if (outOfLives || isLast) {
      // Transition via purple slime into the coded "Redes Podcast / Calculando puntaje" outro bumper
      window.SlimeTransition.play(() => {
        showScreen('outro');
        if (window.Bumpers && typeof window.Bumpers.playOutro === 'function') {
          window.Bumpers.playOutro(() => {
            window.SlimeTransition.play(() => {
              renderResult();
              showScreen('result');
              if (window.SFX) window.SFX.victory();
            });
          });
        } else {
          renderResult();
          showScreen('result');
          if (window.SFX) window.SFX.victory();
        }
      });
    } else {
      window.SlimeTransition.play(() => {
        currentIndex += 1;
        renderQuestion();
      });
    }
  }

  // ==================== RESULT & CARNET ====================

  function computeRank(pct) {
    if (pct >= 90) {
      return {
        rank: 'ÍCONO QUEER LATAM',
        title: '¡Ícono Queer LATAM!',
        message: 'Nivel legendario. Conoces la cultura, el slang y la historia como nadie. ¡Carnet VIP aprobado!',
        approved: true,
      };
    }
    if (pct >= 70) {
      return {
        rank: 'ESTRELLA DEL BALLROOM',
        title: '¡Estrella del Ballroom!',
        message: 'Sirviendo cultura y conocimiento. Tu Carnet Gay oficial ha sido aprobado con honores.',
        approved: true,
      };
    }
    if (pct >= 50) {
      return {
        rank: 'CARIÑO EN PRÁCTICA',
        title: '¡Carnet Provisional!',
        message: 'Vas por muy buen camino. Con unas cuantas rondas más te gradúas de enciclopedia queer.',
        approved: true,
      };
    }
    return {
      rank: 'TURISTA DE LA ESCENA',
      title: '¡Falta Más Cultura Pop!',
      message: 'Aún estás calentando motores. Vuelve a intentarlo para sellar tu acreditación oficial.',
      approved: false,
    };
  }

  function renderAvatarPicker() {
    if (!AVATARS.length) return;
    avatarPickerEl.innerHTML = '';
    AVATARS.forEach((av, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `avatar-opt ${i === 0 ? 'is-selected' : ''}`;
      btn.title = av.name;
      btn.innerHTML = `<img src="${av.image}" alt="${av.name}" />`;
      btn.addEventListener('click', () => {
        if (window.SFX) window.SFX.select();
        carnetAvatarImgEl.src = av.image;
        avatarPickerEl.querySelectorAll('.avatar-opt').forEach((el) => el.classList.remove('is-selected'));
        btn.classList.add('is-selected');
      });
      avatarPickerEl.appendChild(btn);
    });
    carnetAvatarImgEl.src = AVATARS[0].image;
  }

  function renderResult() {
    const total = roundQuestions.length || 1;
    const pct = Math.round((score / total) * 100);
    const info = computeRank(pct);

    currentRank = info.rank;
    currentApproved = info.approved;
    currentFolio = `#LATAM-${String(Math.floor(1000 + Math.random() * 9000))}`;

    resultBadgeEl.textContent = info.approved
      ? '✓ ACREDITACIÓN APROBADA'
      : '★ ACREDITACIÓN EN PRÁCTICA';
    resultBadgeEl.classList.toggle('is-pending', !info.approved);

    resultTitleEl.textContent = info.title;
    resultMessageEl.textContent = info.message;

    statCorrectEl.textContent = `${score} / ${total}`;
    statAccuracyEl.textContent = `${pct}%`;
    statLivesEl.textContent = `${lives} / ${CONFIG.maxLives}`;

    carnetFolioEl.textContent = currentFolio;
    carnetRankDisplayEl.textContent = info.rank;
    carnetScoreDisplayEl.textContent = `${score} / ${total}`;
    carnetStampEl.textContent = info.approved ? 'APROBADO' : 'EN PRÁCTICA';
    carnetStampEl.classList.toggle('is-pending', !info.approved);

    const typedName = inputPlayerName.value.trim();
    carnetNameDisplayEl.textContent = typedName ? typedName.toUpperCase() : 'INVITADE VIP';

    renderAvatarPicker();
  }

  // ==================== START / RESTART FLOW ====================

  function prepareNewGame() {
    score = 0;
    lives = CONFIG.maxLives;
    currentIndex = 0;
    hasAnswered = false;

    const count = Math.min(CONFIG.questionsPerGame, BANK.length);
    let chosen = [];

    if (CONFIG.shuffleQuestions) {
      // Prefer unseen questions first so replaying always feels fresh across all 60 questions
      const unseen = shuffleArray(BANK.filter((q) => !seenQuestionIds.has(q.id)));
      if (unseen.length >= count) {
        chosen = unseen.slice(0, count);
      } else {
        const remainingPool = shuffleArray(BANK.filter((q) => seenQuestionIds.has(q.id)));
        chosen = unseen.concat(remainingPool.slice(0, count - unseen.length));
        seenQuestionIds.clear();
      }
      chosen.forEach((q) => seenQuestionIds.add(q.id));
    } else {
      chosen = BANK.slice(0, count);
    }

    roundQuestions = chosen.map((q) => ({
      ...q,
      options: CONFIG.shuffleOptions ? shuffleArray(q.options) : q.options.slice(),
    }));
  }

  function startNewGame() {
    if (window.SlimeTransition.isRunning()) return;
    if (window.SFX) window.SFX.click();
    prepareNewGame();
    window.SlimeTransition.play(() => {
      renderQuestion();
      showScreen('trivia');
    });
  }

  function goHome() {
    if (window.SlimeTransition.isRunning()) return;
    if (window.SFX) window.SFX.click();
    window.SlimeTransition.play(() => {
      showScreen('start');
    });
  }

  function playIntroSequence() {
    if (window.SlimeTransition.isRunning()) return;
    showScreen('intro');
    if (window.Bumpers && typeof window.Bumpers.playIntro === 'function') {
      window.Bumpers.playIntro(() => {
        window.SlimeTransition.play(() => {
          showScreen('start');
        });
      });
    } else {
      showScreen('start');
    }
  }

  // ==================== EVENT LISTENERS ====================

  btnStart.addEventListener('click', startNewGame);
  btnReplay.addEventListener('click', startNewGame);
  btnHome.addEventListener('click', goHome);
  if (btnReplayIntro) {
    btnReplayIntro.addEventListener('click', () => {
      if (window.SFX) window.SFX.click();
      window.SlimeTransition.play(() => {
        playIntroSequence();
      });
    });
  }
  btnNext.addEventListener('click', advanceNext);

  btnPrevCard.addEventListener('click', () => {
    if (hasAnswered) return;
    setFocusedCard(focusedCard - 1, true);
  });

  btnNextCard.addEventListener('click', () => {
    if (hasAnswered) return;
    setFocusedCard(focusedCard + 1, true);
  });

  btnConfirm.addEventListener('click', () => {
    if (currentScreen !== 'trivia') return;
    if (!hasAnswered) {
      submitAnswer(focusedCard);
    } else {
      advanceNext();
    }
  });

  btnSound.addEventListener('click', () => {
    if (!window.SFX) return;
    const on = window.SFX.toggle();
    soundLabel.textContent = on ? 'SFX ON' : 'SFX OFF';
    btnSound.setAttribute('aria-pressed', String(on));
  });

  inputPlayerName.addEventListener('input', () => {
    const val = inputPlayerName.value.trim();
    carnetNameDisplayEl.textContent = val ? val.toUpperCase() : 'INVITADE VIP';
  });

  btnDownloadCarnet.addEventListener('click', () => {
    if (window.SFX) window.SFX.click();
    const total = roundQuestions.length || 1;
    window.CarnetExporter.download({
      name: inputPlayerName.value.trim() || 'INVITADE VIP',
      rank: currentRank,
      scoreText: `${score} / ${total}`,
      folio: currentFolio,
      approved: currentApproved,
      avatarImgEl: carnetAvatarImgEl,
    });
  });

  // Playful Win95 window buttons on start screen
  document.querySelectorAll('[data-win-action]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.SFX) window.SFX.errorBeep();
      const action = btn.dataset.winAction;
      const msgs = {
        close: '¡ERROR 404! No puedes cerrar esta ventana sin tramitar tu Carnet Gay.',
        min: 'Ventana minimizada... ¡es broma, dale al botón del test!',
        max: 'Modo pantalla máxima: 100% Orgullo Pixel Art activado.',
      };
      winToast.textContent = msgs[action] || msgs.close;
      winToast.classList.remove('hidden');
      clearTimeout(winToast._timer);
      winToast._timer = setTimeout(() => winToast.classList.add('hidden'), 3200);
    });
  });

  // Full Arcade Keyboard Support
  window.addEventListener('keydown', (e) => {
    if (document.activeElement === inputPlayerName) return;
    if (window.SlimeTransition.isRunning()) return;

    if (currentScreen === 'start') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        startNewGame();
      }
      return;
    }

    if (currentScreen === 'trivia') {
      if (!hasAnswered) {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          setFocusedCard(focusedCard - 1, true);
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          setFocusedCard(focusedCard + 1, true);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          submitAnswer(focusedCard);
        } else if (['1', '2', '3', '4'].includes(e.key)) {
          const idx = Number(e.key) - 1;
          if (idx < roundQuestions[currentIndex].options.length) {
            setFocusedCard(idx, false);
            submitAnswer(idx);
          }
        }
      } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') {
        e.preventDefault();
        advanceNext();
      }
    }
  });

  // ==================== INIT ====================

  function init() {
    const bankSize = BANK.length;
    const perRound = Math.min(CONFIG.questionsPerGame, bankSize);
    if (bankSize <= CONFIG.questionsPerGame) {
      metaRoundCount.textContent = `● ${perRound} PREGUNTAS EN DEMO`;
    } else {
      metaRoundCount.textContent = `● ${perRound} ALEATORIAS DE ${bankSize}`;
    }
    playIntroSequence();
  }

  init();
})();
