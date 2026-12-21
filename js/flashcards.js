(() => {
  'use strict';

  let direction = 'muscle'; // 'muscle' | 'exercise' | 'mixed'
  let deck = [];
  let currentIndex = 0;
  let isFlipped = false;
  let swipeStartX = 0;
  let swipeStartY = 0;
  let suppressNextClick = false;

  const els = {};

  function cacheElements() {
    els.modeButtons = document.querySelectorAll('[data-fc-mode]');
    els.counter = document.getElementById('fc-counter');
    els.progressDots = document.getElementById('fc-progress-dots');
    els.card = document.getElementById('fc-card');
    els.front = document.getElementById('fc-front');
    els.back = document.getElementById('fc-back');
    els.reviewBtn = document.getElementById('fc-review-btn');
    els.knownBtn = document.getElementById('fc-known-btn');
    els.shuffleBtn = document.getElementById('fc-shuffle');
  }

  function getCardKey(entry) {
    return `${entry.type}:${entry.item.id}`;
  }

  function buildDeck(mode, shouldShuffle = false) {
    const { MUSCLES, EXERCISES, shuffle } = window.CTData;
    let items = [];

    if (mode === 'muscle') {
      items = MUSCLES.map((m) => ({ type: 'muscle', item: m }));
    } else if (mode === 'exercise') {
      items = EXERCISES.map((e) => ({ type: 'exercise', item: e }));
    } else {
      items = [
        ...MUSCLES.map((m) => ({ type: 'muscle', item: m })),
        ...EXERCISES.map((e) => ({ type: 'exercise', item: e }))
      ];
      shouldShuffle = true;
    }

    return shouldShuffle ? shuffle(items) : items;
  }

  function setFlipped(nextState, instant = false) {
    isFlipped = Boolean(nextState);
    if (instant) {
      els.card.classList.add('is-instant');
    }
    els.card.classList.toggle('is-flipped', isFlipped);
    els.card.setAttribute('aria-pressed', String(isFlipped));
    if (instant) {
      // Force reflow then restore smooth 3D transition
      void els.card.offsetWidth;
      els.card.classList.remove('is-instant');
    }
  }

  function renderMuscleCard(muscle) {
    const { getExercisesForMuscle } = window.CTData;
    const primaryEx = getExercisesForMuscle(muscle.id, false);
    const allEx = getExercisesForMuscle(muscle.id, true);
    const keyExercises = (primaryEx.length > 0 ? primaryEx : allEx).slice(0, 3);
    const isSecondaryOnly = primaryEx.length === 0 && allEx.length > 0;

    els.front.innerHTML = `
      <span class="fc-tag">Muscle</span>
      <h2 class="fc-title">${escapeHtml(muscle.name)}</h2>
      <div class="fc-mini-svg" id="fc-mini-svg"></div>
      <span class="fc-hint">Appuie pour retourner</span>
    `;

    const svgHost = els.front.querySelector('#fc-mini-svg');
    window.CTBodySVG.mount(svgHost, {
      view: muscle.primaryView,
      interactive: false,
      compact: true,
      highlightMuscle: muscle.id
    });

    const exListHtml = keyExercises.length
      ? keyExercises
          .map(
            (ex) => `
              <li>
                <span>${escapeHtml(ex.name)}${isSecondaryOnly ? ' <em class="fc-note">(secondaire)</em>' : ''}</span>
              </li>
            `
          )
          .join('')
      : '<li>Sollicité en stabilisation et renforcement global</li>';

    els.back.innerHTML = `
      <span class="fc-tag fc-tag--back">Infos muscle</span>
      <h3 class="fc-back-title">${escapeHtml(muscle.name)}</h3>
      <div class="fc-info-block">
        <span class="fc-label">Localisation</span>
        <p>${escapeHtml(muscle.location)}</p>
      </div>
      <div class="fc-info-block">
        <span class="fc-label">Rôle principal</span>
        <p>${escapeHtml(muscle.role)}</p>
      </div>
      <div class="fc-info-block">
        <span class="fc-label">Exercices clés</span>
        <ul class="fc-ex-list">${exListHtml}</ul>
      </div>
    `;
  }

  function renderExerciseCard(exercise) {
    const { getMuscleName } = window.CTData;
    const categoryLabel = exercise.category === 'cardio' ? 'Cardio / Pliométrie' : 'Renforcement';
    const categoryClass = exercise.category === 'cardio' ? 'badge--cardio' : 'badge--renfo';

    els.front.innerHTML = `
      <span class="badge ${categoryClass}">${categoryLabel}</span>
      <h2 class="fc-title">${escapeHtml(exercise.name)}</h2>
      <span class="fc-hint">Appuie pour voir les muscles</span>
    `;

    const primaryChips = exercise.primaryMuscles
      .map((id) => `<span class="muscle-chip muscle-chip--primary">${escapeHtml(getMuscleName(id))}</span>`)
      .join('');

    const secondaryChips = exercise.secondaryMuscles.length
      ? exercise.secondaryMuscles
          .map((id) => `<span class="muscle-chip muscle-chip--secondary">${escapeHtml(getMuscleName(id))}</span>`)
          .join('')
      : '<span class="fc-muted">Aucun</span>';

    els.back.innerHTML = `
      <span class="fc-tag fc-tag--back">Muscles sollicités</span>
      <h3 class="fc-back-title">${escapeHtml(exercise.name)}</h3>
      <div class="fc-info-block">
        <span class="fc-label">Muscle(s) principal(aux)</span>
        <div class="chip-list">${primaryChips}</div>
      </div>
      <div class="fc-info-block">
        <span class="fc-label">Muscle(s) secondaire(s)</span>
        <div class="chip-list">${secondaryChips}</div>
      </div>
      <div class="fc-info-block">
        <span class="fc-label">Exécution</span>
        <p>${escapeHtml(exercise.description)}</p>
      </div>
    `;
  }

  function renderProgressDots() {
    if (!els.progressDots || !deck.length) return;
    const statuses = window.CTScoring?.loadFlashcardStatuses
      ? window.CTScoring.loadFlashcardStatuses()
      : {};
    els.progressDots.innerHTML = deck
      .map((entry, idx) => {
        const st = statuses[getCardKey(entry)];
        let cls = 'fc-dot--unseen';
        if (idx === currentIndex) {
          cls = 'fc-dot--current';
        } else if (st === 'known') {
          cls = 'fc-dot--known';
        } else if (st === 'review') {
          cls = 'fc-dot--review';
        }
        return `<span class="fc-dot ${cls}"></span>`;
      })
      .join('');
    els.progressDots.setAttribute('aria-label', `Carte ${currentIndex + 1} sur ${deck.length}`);
  }

  function renderCurrentCard(instantUnflip = true) {
    if (!deck.length) return;
    setFlipped(false, instantUnflip);

    const entry = deck[currentIndex];
    if (entry.type === 'muscle') {
      renderMuscleCard(entry.item);
    } else {
      renderExerciseCard(entry.item);
    }

    els.counter.textContent = `${currentIndex + 1} / ${deck.length}`;
    renderProgressDots();
  }

  function rateCurrentCard(status) {
    if (!deck.length) return;
    const entry = deck[currentIndex];
    if (window.CTScoring?.setFlashcardStatus) {
      window.CTScoring.setFlashcardStatus(getCardKey(entry), status);
    }
    nextCard();
  }

  function setDirection(nextDirection) {
    direction = nextDirection;
    els.modeButtons.forEach((btn) => {
      const isActive = btn.dataset.fcMode === direction;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
    deck = buildDeck(direction, direction === 'mixed');
    currentIndex = 0;
    renderCurrentCard(true);
  }

  function nextCard() {
    if (!deck.length) return;
    currentIndex = (currentIndex + 1) % deck.length;
    renderCurrentCard(true);
  }

  function prevCard() {
    if (!deck.length) return;
    currentIndex = (currentIndex - 1 + deck.length) % deck.length;
    renderCurrentCard(true);
  }

  function shuffleDeck() {
    deck = window.CTData.shuffle(deck);
    currentIndex = 0;
    renderCurrentCard(true);
  }

  const escapeHtml = (str) => window.CTData.escapeHtml(str);

  let activePointerId = null;

  function init() {
    cacheElements();

    els.modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => setDirection(btn.dataset.fcMode));
    });

    els.card.addEventListener('click', () => {
      if (suppressNextClick) {
        suppressNextClick = false;
        return;
      }
      setFlipped(!isFlipped);
    });

    els.card.addEventListener('pointerdown', (event) => {
      activePointerId = event.pointerId;
      swipeStartX = event.clientX;
      swipeStartY = event.clientY;
      if (els.card.setPointerCapture) {
        try {
          els.card.setPointerCapture(event.pointerId);
        } catch {
          // Ignore if pointer capture is unsupported
        }
      }
    });

    els.card.addEventListener('pointercancel', () => {
      activePointerId = null;
    });

    els.card.addEventListener('pointerup', (event) => {
      if (activePointerId !== null && event.pointerId !== activePointerId) return;
      activePointerId = null;
      const dx = event.clientX - swipeStartX;
      const dy = event.clientY - swipeStartY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        suppressNextClick = true;
        rateCurrentCard(dx > 0 ? 'known' : 'review');
      }
    });

    els.card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setFlipped(!isFlipped);
      }
    });

    if (els.reviewBtn) {
      els.reviewBtn.addEventListener('click', () => rateCurrentCard('review'));
    }
    if (els.knownBtn) {
      els.knownBtn.addEventListener('click', () => rateCurrentCard('known'));
    }
    els.shuffleBtn.addEventListener('click', shuffleDeck);
  }

  function open() {
    if (deck.length === 0) {
      setDirection(direction);
    } else {
      renderProgressDots();
    }
  }

  function openMuscle(muscleId) {
    setDirection('muscle');
    const idx = deck.findIndex((entry) => entry.type === 'muscle' && entry.item.id === muscleId);
    if (idx >= 0) {
      currentIndex = idx;
      renderCurrentCard(true);
    }
  }

  function handleKeydown(event) {
    if (event.target.closest('button') && event.key === 'Enter') return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      nextCard();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      prevCard();
    } else if (event.key === ' ' && !event.target.closest('button')) {
      event.preventDefault();
      setFlipped(!isFlipped);
    }
  }

  window.CTFlashcards = {
    init,
    open,
    openMuscle,
    handleKeydown
  };
})();
