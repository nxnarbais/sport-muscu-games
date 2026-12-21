(() => {
  'use strict';

  const MODE_LABELS = {
    anatomy: 'Anatomie',
    exercise_to_muscle: 'Exercice → Muscle',
    muscle_to_exercise: 'Muscle → Exercice',
    mixed: 'Mode Survie (Mixte)'
  };

  const FORMAT_LABELS = {
    sprint: 'Sprint (10)',
    full: 'Complet (20)',
    survival: 'Survie (∞)'
  };

  let state = null;
  let timerInterval = null;
  let autoSwitchTimeout = null;
  let bodyController = null;
  let onFinishCallback = null;

  const els = {};

  function cacheElements() {
    els.modeTitle = document.getElementById('quiz-mode-title');
    els.progressText = document.getElementById('quiz-progress-text');
    els.progressTrack = document.getElementById('quiz-progress-track');
    els.scoreDisplay = document.getElementById('quiz-score-display');
    els.timerDisplay = document.getElementById('quiz-timer-display');
    els.speedRow = document.getElementById('quiz-speed-row');
    els.speedFill = document.getElementById('quiz-speed-fill');
    els.speedValue = document.getElementById('quiz-speed-value');
    els.stage = document.getElementById('quiz-stage');
    els.feedback = document.getElementById('quiz-feedback');
    els.feedbackIcon = document.getElementById('quiz-feedback-icon');
    els.feedbackTitle = document.getElementById('quiz-feedback-title');
    els.feedbackDetail = document.getElementById('quiz-feedback-detail');
    els.ficheBtn = document.getElementById('quiz-fiche-btn');
    els.nextBtn = document.getElementById('quiz-next-btn');
  }

  const escapeHtml = (str) => window.CTData.escapeHtml(str);

  /**
   * Pioche dans un sac mélangé pour éviter les répétitions immédiates.
   */
  function drawFromBag(bagKey, sourceArray, lastIdKey) {
    const { shuffle } = window.CTData;
    if (!state.bags[bagKey] || state.bags[bagKey].length === 0) {
      let fresh = shuffle(sourceArray);
      const lastId = state.lastIds[lastIdKey];
      if (fresh.length > 1 && lastId && fresh[0].id === lastId) {
        const swapIdx = Math.floor(Math.random() * (fresh.length - 1)) + 1;
        [fresh[0], fresh[swapIdx]] = [fresh[swapIdx], fresh[0]];
      }
      state.bags[bagKey] = fresh;
    }
    const item = state.bags[bagKey].shift();
    state.lastIds[lastIdKey] = item.id;
    return item;
  }

  function buildAnatomyQuestion(preferredMuscleId) {
    const target = preferredMuscleId
      ? window.CTData.getMuscle(preferredMuscleId) || drawFromBag('anatomy', window.CTData.MUSCLES, 'anatomy')
      : drawFromBag('anatomy', window.CTData.MUSCLES, 'anatomy');
    return {
      type: 'anatomy',
      targetMuscle: target
    };
  }

  /**
   * Règle d'or QCM : ne jamais proposer deux muscles principaux du même exercice parmi les 4 choix.
   */
  function buildExerciseToMuscleQuestion(preferredMuscleId) {
    const { MUSCLES, EXERCISES, getExercisesForMuscle, shuffle } = window.CTData;
    let exercise = null;
    let correctMuscle = null;

    if (preferredMuscleId) {
      const matching = getExercisesForMuscle(preferredMuscleId, false);
      if (matching.length > 0) {
        exercise = matching[Math.floor(Math.random() * matching.length)];
        correctMuscle = window.CTData.getMuscle(preferredMuscleId);
      }
    }

    if (!exercise) {
      exercise = drawFromBag('exercise_to_muscle', EXERCISES, 'exercise_to_muscle');
      const correctMuscleId =
        exercise.primaryMuscles[Math.floor(Math.random() * exercise.primaryMuscles.length)];
      correctMuscle = window.CTData.getMuscle(correctMuscleId);
    }

    // Exclure TOUS les muscles principaux de l'exercice des distracteurs.
    // On privilégie les muscles de la même région corporelle, puis les autres purs, puis les secondaires.
    const sameRegionPure = MUSCLES.filter(
      (m) =>
        !exercise.primaryMuscles.includes(m.id) &&
        !exercise.secondaryMuscles.includes(m.id) &&
        m.region === correctMuscle.region
    );
    const otherPure = MUSCLES.filter(
      (m) =>
        !exercise.primaryMuscles.includes(m.id) &&
        !exercise.secondaryMuscles.includes(m.id) &&
        m.region !== correctMuscle.region
    );
    const secondaryDistractors = MUSCLES.filter(
      (m) => !exercise.primaryMuscles.includes(m.id) && exercise.secondaryMuscles.includes(m.id)
    );

    const distractorPool = [
      ...shuffle(sameRegionPure),
      ...shuffle(otherPure),
      ...shuffle(secondaryDistractors)
    ];
    const choices = shuffle([correctMuscle, ...distractorPool.slice(0, 3)]);

    return {
      type: 'exercise_to_muscle',
      exercise,
      correctId: correctMuscle.id,
      choices
    };
  }

  /**
   * Muscle → Exercice (QCM 4 choix) sans ambiguïté :
   * 1 exercice qui cible ce muscle en principal + 3 exercices qui ne le ciblent pas en principal.
   */
  function buildMuscleToExerciseQuestion(preferredMuscleId) {
    const { MUSCLES, EXERCISES, getExercisesForMuscle, shuffle } = window.CTData;
    const eligibleMuscles = MUSCLES.filter((m) => getExercisesForMuscle(m.id, false).length > 0);
    let targetMuscle = preferredMuscleId ? window.CTData.getMuscle(preferredMuscleId) : null;
    if (!targetMuscle || getExercisesForMuscle(targetMuscle.id, false).length === 0) {
      targetMuscle = drawFromBag('muscle_to_exercise', eligibleMuscles, 'muscle_to_exercise');
    }

    const matchingExercises = getExercisesForMuscle(targetMuscle.id, false);
    const correctExercise = matchingExercises[Math.floor(Math.random() * matchingExercises.length)];

    const sharesRegion = (ex) =>
      ex.primaryMuscles.some((mId) => window.CTData.getMuscle(mId)?.region === targetMuscle.region);

    const sameRegionPure = EXERCISES.filter(
      (ex) =>
        !ex.primaryMuscles.includes(targetMuscle.id) &&
        !ex.secondaryMuscles.includes(targetMuscle.id) &&
        sharesRegion(ex)
    );
    const otherPure = EXERCISES.filter(
      (ex) =>
        !ex.primaryMuscles.includes(targetMuscle.id) &&
        !ex.secondaryMuscles.includes(targetMuscle.id) &&
        !sharesRegion(ex)
    );
    const secondaryDistractors = EXERCISES.filter(
      (ex) =>
        !ex.primaryMuscles.includes(targetMuscle.id) &&
        ex.secondaryMuscles.includes(targetMuscle.id)
    );

    const distractorPool = [
      ...shuffle(sameRegionPure),
      ...shuffle(otherPure),
      ...shuffle(secondaryDistractors)
    ];
    const choices = shuffle([correctExercise, ...distractorPool.slice(0, 3)]);

    return {
      type: 'muscle_to_exercise',
      targetMuscle,
      correctId: correctExercise.id,
      choices
    };
  }

  function drawTargetedMuscleId() {
    if (!state.targetMuscleIds || state.targetMuscleIds.length === 0) return null;
    if (!state.bags.targeted || state.bags.targeted.length === 0) {
      const fresh = window.CTData.shuffle(state.targetMuscleIds);
      if (fresh.length > 1 && state.lastIds.targeted && fresh[0] === state.lastIds.targeted) {
        const swapIdx = Math.floor(Math.random() * (fresh.length - 1)) + 1;
        [fresh[0], fresh[swapIdx]] = [fresh[swapIdx], fresh[0]];
      }
      state.bags.targeted = fresh;
    }
    const id = state.bags.targeted.shift();
    state.lastIds.targeted = id;
    return id;
  }

  function createNextQuestion() {
    const preferredMuscleId = drawTargetedMuscleId();

    let qType = state.mode;
    if (state.mode === 'mixed') {
      const types = ['anatomy', 'exercise_to_muscle', 'muscle_to_exercise'];
      const available = types.filter((t) => t !== state.lastMixedType);
      qType = available[Math.floor(Math.random() * available.length)];
      state.lastMixedType = qType;
    }

    if (qType === 'anatomy') return buildAnatomyQuestion(preferredMuscleId);
    if (qType === 'exercise_to_muscle') return buildExerciseToMuscleQuestion(preferredMuscleId);
    return buildMuscleToExerciseQuestion(preferredMuscleId);
  }

  function clearTimers() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    if (autoSwitchTimeout) {
      clearTimeout(autoSwitchTimeout);
      autoSwitchTimeout = null;
    }
  }

  function startQuestionTimer() {
    clearTimers();
    state.questionStartTime = performance.now();
    updateTimerUI(0);
    timerInterval = setInterval(() => {
      const elapsed = (performance.now() - state.questionStartTime) / 1000;
      updateTimerUI(elapsed);
    }, 100);
  }

  function updateTimerUI(elapsedSec) {
    els.timerDisplay.textContent = `${elapsedSec.toFixed(1).replace('.', ',')} s`;
    if (state.format !== 'survival') {
      els.timerDisplay.classList.toggle('is-fast', elapsedSec <= 3);
      els.timerDisplay.classList.toggle('is-slow', elapsedSec >= 12);

      if (els.speedRow && els.speedFill && els.speedValue) {
        els.speedRow.hidden = false;
        const speedRatio = Math.max(0, Math.min(1, (15 - elapsedSec) / 12));
        const maxBonus = Math.round((1000 / state.totalQuestions) * 0.3);
        const currentBonus = Math.round(maxBonus * speedRatio);
        els.speedFill.style.width = `${Math.round(speedRatio * 100)}%`;
        els.speedValue.textContent = `+${currentBonus}`;
      }
    } else {
      els.timerDisplay.classList.remove('is-fast', 'is-slow');
      if (els.speedRow) {
        els.speedRow.hidden = true;
      }
    }
  }

  function renderSegmentedProgress() {
    if (!els.progressTrack) return;
    if (state.format === 'survival') {
      els.progressTrack.hidden = true;
      return;
    }

    els.progressTrack.hidden = false;
    els.progressTrack.style.gridTemplateColumns = `repeat(${state.totalQuestions}, minmax(0, 1fr))`;

    let html = '';
    for (let i = 0; i < state.totalQuestions; i++) {
      const outcome = state.segmentStates[i];
      let cls = 'progress-seg--todo';
      if (outcome === 'ok') {
        cls = 'progress-seg--ok';
      } else if (outcome === 'ko') {
        cls = 'progress-seg--ko';
      } else if (i === state.questionNumber - 1) {
        cls = 'progress-seg--now';
      }
      html += `<span class="progress-seg ${cls}"></span>`;
    }
    els.progressTrack.innerHTML = html;

    const okCount = state.segmentStates.filter((s) => s === 'ok').length;
    const koCount = state.segmentStates.filter((s) => s === 'ko').length;
    els.progressTrack.setAttribute(
      'aria-label',
      `Progression : ${okCount} bonnes réponses, ${koCount} erreurs, question ${state.questionNumber} sur ${state.totalQuestions}`
    );
  }

  function updateHeader() {
    els.modeTitle.textContent = `${MODE_LABELS[state.mode]} · ${FORMAT_LABELS[state.format]}`;

    if (state.format === 'survival') {
      els.progressText.innerHTML = `Question <span class="mono">${state.questionNumber}</span>`;
      els.scoreDisplay.textContent = `Série : ${state.streak}`;
      els.progressTrack.hidden = true;
    } else {
      els.progressText.innerHTML = `Question <span class="mono">${state.questionNumber} / ${state.totalQuestions}</span>`;
      els.scoreDisplay.textContent = `${state.score} pts`;
      renderSegmentedProgress();
    }
  }

  function renderQuestion() {
    clearTimers();
    state.answered = false;
    state.currentQuestion = createNextQuestion();
    bodyController = null;

    els.feedback.hidden = true;
    els.feedback.classList.remove('is-correct', 'is-wrong');
    updateHeader();

    const q = state.currentQuestion;
    if (q.type === 'anatomy') {
      renderAnatomyStage(q);
    } else if (q.type === 'exercise_to_muscle') {
      renderExerciseToMuscleStage(q);
    } else {
      renderMuscleToExerciseStage(q);
    }

    startQuestionTimer();
  }

  function renderAnatomyStage(q) {
    els.stage.innerHTML = `
      <div class="anatomy-head">
        <div class="question-prompt question-prompt--compact">
          <span class="prompt-eyebrow">Touche sur le schéma</span>
          <h2 class="prompt-title">${escapeHtml(q.targetMuscle.name)}</h2>
        </div>

        <div class="view-switcher" role="tablist" aria-label="Vue du corps">
          <button type="button" class="view-tab is-active" data-body-view="front" role="tab" aria-selected="true">
            Face
          </button>
          <button type="button" class="view-tab" data-body-view="back" role="tab" aria-selected="false">
            Dos
          </button>
        </div>
      </div>

      <div class="body-stage" id="quiz-body-stage">
        <div class="body-legend" aria-hidden="true">
          <span class="body-legend-item"><span class="body-legend-swatch body-legend-swatch--correct"></span>Bonne zone</span>
          <span class="body-legend-item"><span class="body-legend-swatch body-legend-swatch--zone"></span>Zone cliquable</span>
        </div>
      </div>

      <p class="anatomy-hint">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 11v5M12 8h.01" />
        </svg>
        <span>Si tu te trompes de face, la vue bascule seule vers la bonne.</span>
      </p>
    `;

    const bodyHost = els.stage.querySelector('#quiz-body-stage');
    const legendEl = bodyHost.querySelector('.body-legend');
    const svgMount = document.createElement('div');
    svgMount.className = 'body-svg-mount';
    bodyHost.insertBefore(svgMount, legendEl);
    const tabs = els.stage.querySelectorAll('[data-body-view]');

    function syncTabs(view) {
      tabs.forEach((tab) => {
        const active = tab.dataset.bodyView === view;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });
    }

    bodyController = window.CTBodySVG.mount(svgMount, {
      view: 'front',
      interactive: true,
      onSelect: (clickedMuscleId, clickedView) => handleAnatomyAnswer(clickedMuscleId, clickedView, syncTabs)
    });

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        if (autoSwitchTimeout) {
          clearTimeout(autoSwitchTimeout);
          autoSwitchTimeout = null;
        }
        const view = tab.dataset.bodyView;
        bodyController.setView(view);
        syncTabs(view);
      });
    });
  }

  function handleAnatomyAnswer(clickedMuscleId, clickedView, syncTabs) {
    if (state.answered) return;
    const q = state.currentQuestion;
    const isCorrect = clickedMuscleId === q.targetMuscle.id;
    const { elapsedSec, points } = finalizeAnswerTiming(isCorrect);

    const clickedMuscle = window.CTData.getMuscle(clickedMuscleId);
    const clickedName = clickedMuscle ? clickedMuscle.name : clickedMuscleId;
    recordAttemptAndLog({
      muscleId: q.targetMuscle.id,
      muscleName: q.targetMuscle.name,
      contextLabel: 'Anatomie',
      pickedLabel: clickedName,
      correctLabel: q.targetMuscle.name,
      isCorrect,
      elapsedSec
    });

    bodyController.setLocked(true);

    if (isCorrect) {
      bodyController.highlight(q.targetMuscle.id, 'correct', true);
      showFeedback(
        true,
        points,
        elapsedSec,
        `${q.targetMuscle.name} — ${q.targetMuscle.location}.`,
        q.targetMuscle.id,
        q.targetMuscle.name
      );
    } else {
      bodyController.highlight(clickedMuscleId, 'wrong', false);
      bodyController.highlight(q.targetMuscle.id, 'correct', false);

      const needsViewSwitch = !q.targetMuscle.views.includes(clickedView);
      const viewLabel = q.targetMuscle.primaryView === 'front' ? 'Face' : 'Dos';

      if (needsViewSwitch) {
        autoSwitchTimeout = setTimeout(() => {
          if (bodyController) {
            bodyController.setView(q.targetMuscle.primaryView);
            syncTabs(q.targetMuscle.primaryView);
          }
        }, 550);
      }

      const detail = needsViewSwitch
        ? `Tu as cliqué sur : ${clickedName}. ${q.targetMuscle.name} est sur la vue ${viewLabel} (bascule automatique).`
        : `Tu as cliqué sur : ${clickedName}. La bonne zone (${q.targetMuscle.name}) est surlignée.`;

      showFeedback(false, 0, elapsedSec, detail, q.targetMuscle.id, q.targetMuscle.name);
    }
  }

  function renderExerciseToMuscleStage(q) {
    const ex = q.exercise;
    const catLabel = ex.category === 'cardio' ? 'Cardio / Pliométrie' : 'Renforcement';
    const catClass = ex.category === 'cardio' ? 'badge--cardio' : 'badge--renfo';

    els.stage.innerHTML = `
      <div class="exercise-banner">
        <div class="exercise-banner-top">
          <div>
            <span class="badge ${catClass}">${catLabel}</span>
            <h2 class="exercise-name">${escapeHtml(ex.name)}</h2>
          </div>
        </div>
        <p class="exercise-desc">${escapeHtml(ex.description)}</p>
      </div>

      <p class="qcm-question">Quel muscle principal est sollicité ?</p>

      <div class="choices-grid" role="group" aria-label="Choix de réponses">
        ${q.choices
          .map(
            (muscle, idx) => `
              <button type="button" class="choice-btn" data-choice-id="${muscle.id}">
                <span class="choice-key" aria-hidden="true">${String.fromCharCode(65 + idx)}</span>
                <span class="choice-label">${escapeHtml(muscle.name)}</span>
                <span class="choice-status" aria-hidden="true"></span>
              </button>
            `
          )
          .join('')}
      </div>
    `;

    els.stage.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleQcmAnswer(btn.dataset.choiceId));
    });
  }

  function renderMuscleToExerciseStage(q) {
    els.stage.innerHTML = `
      <div class="question-prompt">
        <span class="prompt-eyebrow">Muscle cible</span>
        <h2 class="prompt-title prompt-title--large">${escapeHtml(q.targetMuscle.name)}</h2>
      </div>

      <p class="qcm-question">Quel exercice permet de travailler ce muscle ?</p>

      <div class="choices-grid" role="group" aria-label="Choix d'exercices">
        ${q.choices
          .map(
            (ex, idx) => `
              <button type="button" class="choice-btn" data-choice-id="${ex.id}">
                <span class="choice-key" aria-hidden="true">${String.fromCharCode(65 + idx)}</span>
                <span class="choice-label">${escapeHtml(ex.name)}</span>
                <span class="choice-status" aria-hidden="true"></span>
              </button>
            `
          )
          .join('')}
      </div>
    `;

    els.stage.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleQcmAnswer(btn.dataset.choiceId));
    });
  }

  const CHECK_ICON_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L19 7" /></svg>`;
  const CROSS_ICON_SVG = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>`;

  function handleQcmAnswer(selectedId) {
    if (state.answered) return;
    const q = state.currentQuestion;
    const isCorrect = selectedId === q.correctId;
    const { elapsedSec, points } = finalizeAnswerTiming(isCorrect);

    els.stage.querySelectorAll('.choice-btn').forEach((btn) => {
      btn.disabled = true;
      const id = btn.dataset.choiceId;
      const statusEl = btn.querySelector('.choice-status');
      if (id === q.correctId) {
        btn.classList.add('is-correct');
        if (statusEl) {
          statusEl.innerHTML = CHECK_ICON_SVG;
        }
      } else if (id === selectedId && !isCorrect) {
        btn.classList.add('is-wrong');
        if (statusEl) {
          statusEl.innerHTML = `<span class="choice-picked-tag">Ta réponse</span>${CROSS_ICON_SVG}`;
        }
      }
    });

    const { getMuscleName, getExercise } = window.CTData;
    let detail = '';
    let ficheMuscleId = null;
    let correctLabel = '';

    if (q.type === 'exercise_to_muscle') {
      ficheMuscleId = q.correctId;
      correctLabel = getMuscleName(q.correctId);
      const pickedLabel = getMuscleName(selectedId);
      const primaries = q.exercise.primaryMuscles.map(getMuscleName).join(', ');
      const secondaries = q.exercise.secondaryMuscles.map(getMuscleName).join(', ');
      detail = isCorrect
        ? `Principal : ${primaries}${secondaries ? ` · Secondaires : ${secondaries}` : ''}.`
        : `Tu as dit ${pickedLabel}. Principal : ${primaries}${secondaries ? ` · Secondaires : ${secondaries}` : ''}.`;

      recordAttemptAndLog({
        muscleId: q.correctId,
        muscleName: correctLabel,
        contextLabel: q.exercise.name,
        pickedLabel,
        correctLabel,
        isCorrect,
        elapsedSec
      });
    } else {
      ficheMuscleId = q.targetMuscle.id;
      const correctEx = getExercise(q.correctId);
      const pickedEx = getExercise(selectedId);
      correctLabel = correctEx.name;
      const primaries = correctEx.primaryMuscles.map(getMuscleName).join(', ');
      detail = isCorrect
        ? `${correctEx.name} sollicite principalement : ${primaries}.`
        : `Tu as dit ${pickedEx.name}. ${correctEx.name} sollicite principalement : ${primaries}.`;

      recordAttemptAndLog({
        muscleId: q.targetMuscle.id,
        muscleName: q.targetMuscle.name,
        contextLabel: correctEx.name,
        pickedLabel: pickedEx.name,
        correctLabel: correctEx.name,
        isCorrect,
        elapsedSec
      });
    }

    showFeedback(isCorrect, points, elapsedSec, detail, ficheMuscleId, correctLabel);
  }

  function recordAttemptAndLog(entry) {
    if (window.CTScoring?.recordMuscleAttempt) {
      window.CTScoring.recordMuscleAttempt(entry.muscleId, entry.isCorrect);
    }
    state.questionLog.push({
      ...entry,
      isSlow: entry.isCorrect && entry.elapsedSec > 10
    });
  }

  function finalizeAnswerTiming(isCorrect) {
    clearTimers();
    state.answered = true;
    const elapsedSec = Math.max(0.1, (performance.now() - state.questionStartTime) / 1000);
    state.totalTimeSec += elapsedSec;
    state.answeredCount += 1;

    if (state.format !== 'survival') {
      state.segmentStates[state.questionNumber - 1] = isCorrect ? 'ok' : 'ko';
    }

    let points = 0;
    if (state.format === 'survival') {
      if (isCorrect) {
        state.streak += 1;
        state.correctCount += 1;
      } else {
        state.survivalFailed = true;
      }
    } else {
      points = window.CTScoring.calculateQuestionScore(isCorrect, elapsedSec, state.totalQuestions);
      if (isCorrect) {
        state.score += points;
        state.correctCount += 1;
        const basePts = Math.round((1000 / state.totalQuestions) * 0.7);
        state.speedBonusTotal += Math.max(0, points - basePts);
      }
    }

    updateTimerUI(elapsedSec);
    if (state.format === 'survival') {
      els.scoreDisplay.textContent = `Série : ${state.streak}`;
    } else {
      els.scoreDisplay.textContent = `${state.score} pts`;
      renderSegmentedProgress();
    }

    return { elapsedSec, points };
  }

  function showFeedback(isCorrect, points, elapsedSec, detailText, ficheMuscleId, correctLabel) {
    state.currentFicheMuscleId = ficheMuscleId || null;
    els.feedback.hidden = false;
    els.feedback.classList.toggle('is-correct', isCorrect);
    els.feedback.classList.toggle('is-wrong', !isCorrect);

    if (els.feedbackIcon) {
      els.feedbackIcon.innerHTML = isCorrect ? CHECK_ICON_SVG : CROSS_ICON_SVG;
    }
    if (els.ficheBtn) {
      els.ficheBtn.hidden = !state.currentFicheMuscleId;
    }

    if (isCorrect) {
      if (state.format === 'survival') {
        els.feedbackTitle.textContent = `Bonne réponse ! (Série : ${state.streak})`;
      } else {
        const speedTag = elapsedSec <= 3 ? ' · Bonus vitesse max !' : '';
        els.feedbackTitle.textContent = `Bonne réponse ! +${points} pts${speedTag}`;
      }
    } else {
      const targetHint = correctLabel ? ` : c'est ${correctLabel}` : '';
      els.feedbackTitle.textContent =
        state.format === 'survival'
          ? `Raté${targetHint} · Fin de la série`
          : `Presque${targetHint}`;
    }

    els.feedbackDetail.textContent = detailText;

    const isLast =
      state.survivalFailed ||
      (state.format !== 'survival' && state.questionNumber >= state.totalQuestions);

    const nextLabel = els.nextBtn.querySelector('span');
    if (nextLabel) {
      nextLabel.textContent = isLast ? 'Voir les résultats' : 'Question suivante';
    } else {
      els.nextBtn.textContent = isLast ? 'Voir les résultats' : 'Question suivante';
    }
    els.nextBtn.focus({ preventScroll: true });
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    els.feedback.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest'
    });
  }

  function advance() {
    if (!state || !state.answered) return;

    const isFinished =
      state.survivalFailed ||
      (state.format !== 'survival' && state.questionNumber >= state.totalQuestions);

    if (isFinished) {
      finishSession();
      return;
    }

    state.questionNumber += 1;
    renderQuestion();
  }

  function finishSession() {
    clearTimers();
    const finalScore = state.format === 'survival' ? state.streak : state.score;
    const recordOutcome = state.isTargeted
      ? { isNewRecord: false, best: window.CTScoring.getModeRecord(state.mode, state.format) }
      : window.CTScoring.recordSession(state.mode, state.format, finalScore);

    const summary = {
      mode: state.mode,
      modeLabel: state.isTargeted ? 'Session ciblée' : MODE_LABELS[state.mode],
      format: state.format,
      formatLabel: FORMAT_LABELS[state.format],
      score: finalScore,
      speedBonusTotal: state.speedBonusTotal,
      correctCount: state.correctCount,
      totalQuestions: state.format === 'survival' ? state.answeredCount : state.totalQuestions,
      totalTimeSec: state.totalTimeSec,
      answeredCount: state.answeredCount,
      isNewRecord: recordOutcome.isNewRecord && finalScore > 0,
      best: recordOutcome.best,
      questionLog: state.questionLog,
      isTargeted: state.isTargeted
    };

    if (typeof onFinishCallback === 'function') {
      onFinishCallback(summary);
    }
  }

  function start(mode, format, onFinish, options = {}) {
    clearTimers();
    onFinishCallback = onFinish;

    const totalQuestions = format === 'sprint' ? 10 : format === 'full' ? 20 : Infinity;
    const targetMuscleIds = Array.isArray(options.targetMuscleIds) && options.targetMuscleIds.length
      ? options.targetMuscleIds.slice()
      : null;

    state = {
      mode,
      format,
      totalQuestions,
      targetMuscleIds,
      isTargeted: Boolean(targetMuscleIds),
      questionNumber: 1,
      score: 0,
      speedBonusTotal: 0,
      streak: 0,
      correctCount: 0,
      answeredCount: 0,
      totalTimeSec: 0,
      survivalFailed: false,
      answered: false,
      questionStartTime: 0,
      currentQuestion: null,
      currentFicheMuscleId: null,
      segmentStates: [],
      questionLog: [],
      lastMixedType: null,
      bags: {},
      lastIds: {}
    };

    renderQuestion();
  }

  function stop() {
    clearTimers();
    state = null;
    bodyController = null;
  }

  function handleKeydown(event) {
    if (!state) return;
    if (state.answered) {
      if (event.key === 'Enter' || event.key === ' ') {
        if (document.activeElement !== els.nextBtn) {
          event.preventDefault();
          advance();
        }
      }
      return;
    }

    // Raccourcis clavier 1-4 pour les QCM
    if (
      state.currentQuestion &&
      (state.currentQuestion.type === 'exercise_to_muscle' ||
        state.currentQuestion.type === 'muscle_to_exercise')
    ) {
      const num = Number(event.key);
      if (num >= 1 && num <= 4) {
        const btn = els.stage.querySelectorAll('.choice-btn')[num - 1];
        if (btn && !btn.disabled) {
          event.preventDefault();
          btn.click();
        }
      }
    }
  }

  function init() {
    cacheElements();
    els.nextBtn.addEventListener('click', advance);
    if (els.ficheBtn) {
      els.ficheBtn.addEventListener('click', () => {
        if (state && state.currentFicheMuscleId && window.CTApp?.openMuscleFiche) {
          const muscleId = state.currentFicheMuscleId;
          stop();
          window.CTApp.openMuscleFiche(muscleId);
        }
      });
    }
  }

  window.CTQuiz = {
    init,
    start,
    stop,
    handleKeydown,
    MODE_LABELS,
    FORMAT_LABELS
  };
})();
