(() => {
  'use strict';

  const STORAGE_KEY = 'cross_training_quiz_records_v1';
  const MASTERY_STORAGE_KEY = 'cross_training_mastery_v1';
  const FLASHCARD_STORAGE_KEY = 'cross_training_flashcards_v1';

  const DEFAULT_RECORDS = {
    bestSprint: 0,
    bestFull: 0,
    bestSurvival: 0,
    byMode: {
      anatomy: { sprint: 0, full: 0, survival: 0 },
      exercise_to_muscle: { sprint: 0, full: 0, survival: 0 },
      muscle_to_exercise: { sprint: 0, full: 0, survival: 0 },
      mixed: { survival: 0 }
    }
  };

  /**
   * Calcule les points obtenus sur une question en mode Sprint (10) ou Complet (20).
   * Formule exacte :
   * scoreQuestion = Math.round(maxPts * (0.7 + 0.3 * Math.max(0, Math.min(1, (15 - tempsSec) / 12))))
   */
  function calculateQuestionScore(isCorrect, tempsSec, totalQuestions) {
    if (!isCorrect) return 0;
    const maxPts = 1000 / totalQuestions;
    const speedRatio = Math.max(0, Math.min(1, (15 - tempsSec) / 12));
    return Math.round(maxPts * (0.7 + 0.3 * speedRatio));
  }

  function loadRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredCloneSafe(DEFAULT_RECORDS);
      const parsed = JSON.parse(raw);
      return mergeRecords(parsed);
    } catch {
      return structuredCloneSafe(DEFAULT_RECORDS);
    }
  }

  function saveRecords(records) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
    } catch {
      // Stockage bloqué (navigation privée stricte, etc.) : on ignore silencieusement.
    }
  }

  function mergeRecords(parsed) {
    const base = structuredCloneSafe(DEFAULT_RECORDS);
    if (!parsed || typeof parsed !== 'object') return base;
    base.bestSprint = Number(parsed.bestSprint) || 0;
    base.bestFull = Number(parsed.bestFull) || 0;
    base.bestSurvival = Number(parsed.bestSurvival) || 0;
    if (parsed.byMode && typeof parsed.byMode === 'object') {
      for (const mode of Object.keys(base.byMode)) {
        if (parsed.byMode[mode] && typeof parsed.byMode[mode] === 'object') {
          for (const format of Object.keys(base.byMode[mode])) {
            base.byMode[mode][format] = Number(parsed.byMode[mode][format]) || 0;
          }
        }
      }
    }
    return base;
  }

  function structuredCloneSafe(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Enregistre un résultat de session et indique s'il s'agit d'un nouveau record.
   * @param {string} mode - 'anatomy' | 'exercise_to_muscle' | 'muscle_to_exercise' | 'mixed'
   * @param {string} format - 'sprint' | 'full' | 'survival'
   * @param {number} score - Score sur 1000 (sprint/full) ou streak (survival)
   * @returns {{ isNewRecord: boolean, previousBest: number, best: number, records: object }}
   */
  function recordSession(mode, format, score) {
    const records = loadRecords();
    if (!records.byMode[mode]) {
      records.byMode[mode] = { sprint: 0, full: 0, survival: 0 };
    }

    const previousBest = records.byMode[mode][format] || 0;
    let isNewRecord = false;

    if (score > previousBest) {
      records.byMode[mode][format] = score;
      isNewRecord = true;
    }

    if (format === 'sprint' && score > records.bestSprint) {
      records.bestSprint = score;
      isNewRecord = true;
    } else if (format === 'full' && score > records.bestFull) {
      records.bestFull = score;
      isNewRecord = true;
    } else if (format === 'survival' && score > records.bestSurvival) {
      records.bestSurvival = score;
      isNewRecord = true;
    }

    saveRecords(records);

    return {
      isNewRecord,
      previousBest,
      best: Math.max(previousBest, score),
      records
    };
  }

  function getModeRecord(mode, format) {
    const records = loadRecords();
    return records.byMode[mode]?.[format] || 0;
  }

  function formatAvgTime(totalSeconds, count) {
    if (!count || count <= 0) return '0,0 s';
    const avg = totalSeconds / count;
    return `${avg.toFixed(1).replace('.', ',')} s`;
  }

  /* =========================================================
     Maîtrise par muscle (localStorage)
     ========================================================= */
  function loadMastery() {
    try {
      const raw = localStorage.getItem(MASTERY_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveMastery(mastery) {
    try {
      localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(mastery));
    } catch {
      // Ignore storage restrictions
    }
  }

  function recordMuscleAttempt(muscleId, isCorrect) {
    if (!muscleId) return;
    const mastery = loadMastery();
    const entry = mastery[muscleId] && typeof mastery[muscleId] === 'object'
      ? mastery[muscleId]
      : { right: 0, wrong: 0 };

    const nextRight = (Number(entry.right) || 0) + (isCorrect ? 1 : 0);
    const nextWrong = (Number(entry.wrong) || 0) + (isCorrect ? 0 : 1);
    mastery[muscleId] = { right: nextRight, wrong: nextWrong };
    saveMastery(mastery);
  }

  function getMuscleMastery(muscleId, masteryMap) {
    const map = masteryMap || loadMastery();
    const entry = map[muscleId];
    const right = Number(entry?.right) || 0;
    const wrong = Number(entry?.wrong) || 0;
    const total = right + wrong;

    if (total === 0) {
      return { muscleId, right: 0, wrong: 0, total: 0, pct: null, status: 'unseen', label: 'Non évalué' };
    }

    const pct = Math.round((right / total) * 100);
    let status = 'weak';
    let label = 'À revoir';
    if (pct >= 80) {
      status = 'mastered';
      label = 'Maîtrisé';
    } else if (pct >= 50) {
      status = 'learning';
      label = 'En cours';
    }

    return { muscleId, right, wrong, total, pct, status, label };
  }

  function getAllMastery(muscles) {
    const map = loadMastery();
    const items = (muscles || []).map((m) => ({
      muscle: m,
      ...getMuscleMastery(m.id, map)
    }));

    const masteredCount = items.filter((i) => i.status === 'mastered').length;
    const weakItems = items.filter((i) => i.status === 'weak' || i.status === 'learning');
    const unseenItems = items.filter((i) => i.status === 'unseen');

    return {
      masteredCount,
      totalCount: items.length,
      weakItems,
      unseenItems,
      items
    };
  }

  /* =========================================================
     Statut des flashcards (localStorage)
     ========================================================= */
  function loadFlashcardStatuses() {
    try {
      const raw = localStorage.getItem(FLASHCARD_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
      return {};
    }
  }

  function setFlashcardStatus(cardKey, status) {
    if (!cardKey) return;
    const statuses = loadFlashcardStatuses();
    if (status === 'known' || status === 'review') {
      statuses[cardKey] = status;
    } else {
      delete statuses[cardKey];
    }
    try {
      localStorage.setItem(FLASHCARD_STORAGE_KEY, JSON.stringify(statuses));
    } catch {
      // Ignore storage restrictions
    }
  }

  window.CTScoring = {
    calculateQuestionScore,
    loadRecords,
    recordSession,
    getModeRecord,
    formatAvgTime,
    loadMastery,
    recordMuscleAttempt,
    getMuscleMastery,
    getAllMastery,
    loadFlashcardStatuses,
    setFlashcardStatus
  };
})();
