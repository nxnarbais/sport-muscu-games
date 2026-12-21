(() => {
  'use strict';

  const THEME_STORAGE_KEY = 'color-scheme';
  const VIEWS = ['home', 'setup', 'quiz', 'results', 'flashcards', 'progress'];

  const MODE_DESCRIPTIONS = {
    anatomy: 'Repère les 12 muscles sur le schéma anatomique interactif Face / Dos.',
    exercise_to_muscle: 'Identifie le muscle principal sollicité par chaque exercice du cycle.',
    muscle_to_exercise: 'Choisis le bon exercice pour travailler le muscle demandé.'
  };

  let currentView = 'home';
  let selectedMode = 'anatomy';
  let lastSessionConfig = { mode: 'anatomy', format: 'sprint' };
  let lastWeakMuscleIds = [];

  const els = {};

  function cacheElements() {
    els.views = Object.fromEntries(VIEWS.map((v) => [v, document.getElementById(`view-${v}`)]));
    els.backBtn = document.getElementById('nav-back-btn');
    els.themeBtn = document.getElementById('theme-toggle-btn');
    els.colorSchemeMeta = document.querySelector('meta[name="color-scheme"]');

    // Home records & mastery
    els.recSprint = document.getElementById('home-record-sprint');
    els.recFull = document.getElementById('home-record-full');
    els.recSurvival = document.getElementById('home-record-survival');
    els.recSurvivalInline = document.getElementById('home-survival-inline');
    els.homeMasteryArc = document.getElementById('home-mastery-arc');
    els.homeMasterySvg = document.getElementById('home-mastery-svg');
    els.homeMasteryCount = document.getElementById('home-mastery-count');
    els.homeMasteryTitle = document.getElementById('home-mastery-title');
    els.homeMasterySub = document.getElementById('home-mastery-sub');
    els.homeWeakBtn = document.getElementById('home-weak-btn');
    els.desktopHeroTitle = document.getElementById('desktop-hero-title');
    els.desktopHeroSub = document.getElementById('desktop-hero-sub');
    els.desktopWeakBtn = document.getElementById('desktop-weak-btn');
    els.desktopRecSprint = document.getElementById('desktop-record-sprint');
    els.desktopRecFull = document.getElementById('desktop-record-full');
    els.desktopRecSurvival = document.getElementById('desktop-record-survival');
    els.desktopMuscleGrid = document.getElementById('desktop-muscle-grid');
    els.progressMuscleGrid = document.getElementById('progress-muscle-grid');
    els.bottomNav = document.getElementById('mobile-bottom-nav');
    els.bottomNavBtns = document.querySelectorAll('[data-tab]');
    els.desktopNavBtns = document.querySelectorAll('[data-desktop-nav]');

    // Setup view
    els.setupTitle = document.getElementById('setup-mode-title');
    els.setupDesc = document.getElementById('setup-mode-desc');
    els.setupRecSprint = document.getElementById('setup-rec-sprint');
    els.setupRecFull = document.getElementById('setup-rec-full');
    els.setupRecSurvival = document.getElementById('setup-rec-survival');

    // Results view
    els.resBadge = document.getElementById('results-new-record');
    els.resMode = document.getElementById('results-mode-label');
    els.resScore = document.getElementById('results-score-value');
    els.resScoreSub = document.getElementById('results-score-sub');
    els.resCorrect = document.getElementById('results-correct');
    els.resAvgTime = document.getElementById('results-avg-time');
    els.resThirdLabel = document.getElementById('results-third-label');
    els.resBest = document.getElementById('results-best');
    els.resReviewSection = document.getElementById('results-review-section');
    els.resReviewSummary = document.getElementById('results-review-summary');
    els.resReviewList = document.getElementById('results-review-list');
    els.resTargetedBtn = document.getElementById('results-targeted-btn');
    els.resRetry = document.getElementById('results-retry-btn');
    els.resHome = document.getElementById('results-home-btn');
  }

  /* =========================================================
     Thème sombre / clair (conforme à <meta name="color-scheme">)
     ========================================================= */
  function getSystemScheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function getStoredScheme() {
    try {
      const value = localStorage.getItem(THEME_STORAGE_KEY);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  function getRenderedScheme() {
    return getStoredScheme() || getSystemScheme();
  }

  function applyColorScheme(storedValue) {
    const metaValue = storedValue === 'light' || storedValue === 'dark' ? storedValue : 'light dark';
    if (els.colorSchemeMeta) {
      els.colorSchemeMeta.setAttribute('content', metaValue);
    }
    const rendered = storedValue || getSystemScheme();
    document.documentElement.dataset.theme = rendered;
    els.themeBtn.setAttribute(
      'aria-label',
      rendered === 'dark' ? 'Passer en thème clair' : 'Passer en thème sombre'
    );
  }

  function toggleTheme() {
    const rendered = getRenderedScheme();
    const target = rendered === 'dark' ? 'light' : 'dark';
    const system = getSystemScheme();

    if (target === system) {
      try {
        localStorage.removeItem(THEME_STORAGE_KEY);
      } catch {
        // Ignore storage restrictions
      }
      applyColorScheme(null);
    } else {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, target);
      } catch {
        // Ignore storage restrictions
      }
      applyColorScheme(target);
    }
  }

  /* =========================================================
     Navigation SPA
     ========================================================= */
  function showView(viewName) {
    if (!VIEWS.includes(viewName)) return;

    if (currentView === 'quiz' && viewName !== 'quiz') {
      window.CTQuiz.stop();
    }

    currentView = viewName;
    for (const name of VIEWS) {
      els.views[name].hidden = name !== viewName;
    }

    els.backBtn.hidden = viewName === 'home';
    if (els.bottomNav) {
      els.bottomNav.hidden = viewName === 'quiz' || viewName === 'flashcards';
    }
    syncActiveNav(viewName);

    if (viewName === 'home') {
      refreshHomeRecords();
    } else if (viewName === 'progress') {
      renderProgressView();
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function syncActiveNav(viewName) {
    const activeTab =
      viewName === 'home'
        ? 'home'
        : viewName === 'progress' || viewName === 'results'
          ? 'progress'
          : 'train';

    if (els.bottomNavBtns) {
      els.bottomNavBtns.forEach((btn) => {
        const isCurrent = btn.dataset.tab === activeTab;
        btn.classList.toggle('is-active', isCurrent);
        if (isCurrent) {
          btn.setAttribute('aria-current', 'page');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
    }

    if (els.desktopNavBtns) {
      const desktopActive =
        viewName === 'home'
          ? 'home'
          : viewName === 'flashcards'
            ? 'flashcards'
            : viewName === 'progress' || viewName === 'results'
              ? 'progress'
              : selectedMode === 'anatomy'
                ? 'anatomy'
                : 'exercise_to_muscle';
      els.desktopNavBtns.forEach((btn) => {
        const isCurrent = btn.dataset.desktopNav === desktopActive;
        btn.classList.toggle('is-active', isCurrent);
        if (isCurrent) {
          btn.setAttribute('aria-current', 'page');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
    }
  }

  function buildMuscleGridMarkup() {
    if (!window.CTData) return '';
    const { MUSCLES, escapeHtml } = window.CTData;
    const { items } = window.CTScoring.getAllMastery(MUSCLES);
    return items.map(({ muscle: m, pct, status, label }) => {
      const viewLabel =
        m.views.includes('front') && m.views.includes('back')
          ? 'Face et dos'
          : m.primaryView === 'front'
            ? 'Face'
            : 'Dos';
      const pctText = pct === null ? '—' : `${pct} %`;
      const fillWidth = pct === null ? 0 : pct;
      const fillClass =
        status === 'mastered'
          ? 'muscle-tile-fill--mastered'
          : status === 'weak'
            ? 'muscle-tile-fill--weak'
            : 'muscle-tile-fill--learning';
      return `
        <button type="button" class="muscle-tile" data-progress-muscle="${escapeHtml(m.id)}">
          <span class="muscle-tile-top">
            <span class="muscle-tile-view">${escapeHtml(viewLabel)}</span>
            <span class="muscle-tile-pct">${escapeHtml(pctText)}</span>
          </span>
          <strong class="muscle-tile-name">${escapeHtml(m.name)}</strong>
          <span class="muscle-tile-bar"><span class="muscle-tile-fill ${fillClass}" style="width: ${fillWidth}%"></span></span>
          <span class="muscle-tile-status">${escapeHtml(label)}</span>
        </button>
      `;
    }).join('');
  }

  function renderProgressView() {
    if (!els.progressMuscleGrid || !window.CTData) return;
    els.progressMuscleGrid.innerHTML = buildMuscleGridMarkup();
    els.progressMuscleGrid.querySelectorAll('[data-progress-muscle]').forEach((btn) => {
      btn.addEventListener('click', () => openMuscleFiche(btn.dataset.progressMuscle));
    });
  }

  function refreshHomeRecords() {
    const records = window.CTScoring.loadRecords();
    els.recSprint.textContent = records.bestSprint > 0 ? `${records.bestSprint}/1000` : '—';
    els.recFull.textContent = records.bestFull > 0 ? `${records.bestFull}/1000` : '—';
    els.recSurvival.textContent = records.bestSurvival > 0 ? `${records.bestSurvival}` : '—';
    if (els.recSurvivalInline) {
      els.recSurvivalInline.textContent = records.bestSurvival > 0 ? `${records.bestSurvival}` : '0';
    }
    if (els.desktopRecSprint) {
      els.desktopRecSprint.innerHTML = records.bestSprint > 0
        ? `${records.bestSprint}<span> / 1000</span>`
        : '—';
    }
    if (els.desktopRecFull) {
      els.desktopRecFull.innerHTML = records.bestFull > 0
        ? `${records.bestFull}<span> / 1000</span>`
        : '—';
    }
    if (els.desktopRecSurvival) {
      els.desktopRecSurvival.innerHTML = records.bestSurvival > 0
        ? `${records.bestSurvival}<span> bonnes réponses</span>`
        : '—';
    }

    if (window.CTData && els.homeMasteryCount) {
      const { masteredCount, totalCount, weakItems, unseenItems } = window.CTScoring.getAllMastery(
        window.CTData.MUSCLES
      );
      const circ = 188.5;
      const dash = ((masteredCount / Math.max(1, totalCount)) * circ).toFixed(1);
      if (els.homeMasteryArc) {
        els.homeMasteryArc.setAttribute('stroke-dasharray', `${dash} 189`);
      }
      if (els.homeMasterySvg) {
        els.homeMasterySvg.setAttribute(
          'aria-label',
          `${masteredCount} muscles maîtrisés sur ${totalCount}`
        );
      }
      els.homeMasteryCount.textContent = `${masteredCount}/${totalCount}`;
      els.homeMasteryTitle.textContent = `${masteredCount} muscle${masteredCount > 1 ? 's' : ''} maîtrisé${masteredCount > 1 ? 's' : ''}`;

      const remaining = totalCount - masteredCount;
      if (els.desktopHeroTitle && els.desktopHeroSub) {
        els.desktopHeroTitle.textContent =
          remaining === 0
            ? 'Tous tes muscles sont maîtrisés'
            : `Plus que ${remaining} muscle${remaining > 1 ? 's' : ''} avant d'être prêt`;
        els.desktopHeroSub.textContent = `Tu maîtrises ${masteredCount} muscle${masteredCount > 1 ? 's' : ''} sur ${totalCount}. Une session ciblée de 10 questions sur tes points faibles prend environ 2 minutes.`;
      }

      if (els.desktopMuscleGrid) {
        els.desktopMuscleGrid.innerHTML = buildMuscleGridMarkup();
        els.desktopMuscleGrid.querySelectorAll('[data-progress-muscle]').forEach((btn) => {
          btn.addEventListener('click', () => openMuscleFiche(btn.dataset.progressMuscle));
        });
      }

      if (masteredCount === totalCount) {
        els.homeMasterySub.textContent = 'Tous les muscles sont maîtrisés !';
      } else if (weakItems.length > 0) {
        const names = weakItems.slice(0, 3).map((i) => i.muscle.name);
        const rest = weakItems.length - names.length;
        els.homeMasterySub.textContent =
          rest > 0
            ? `À revoir : ${names.join(', ')} et ${rest} autre${rest > 1 ? 's' : ''}`
            : `À revoir : ${names.join(', ')}`;
      } else if (unseenItems.length === totalCount) {
        els.homeMasterySub.textContent = 'Fais un quiz pour évaluer tes points faibles';
      } else {
        els.homeMasterySub.textContent = `${unseenItems.length} muscle${unseenItems.length > 1 ? 's' : ''} pas encore évalué${unseenItems.length > 1 ? 's' : ''}`;
      }
    }
  }

  function openSetup(mode) {
    selectedMode = mode;
    els.setupTitle.textContent = window.CTQuiz.MODE_LABELS[mode] || mode;
    els.setupDesc.textContent = MODE_DESCRIPTIONS[mode] || '';

    const sprintRec = window.CTScoring.getModeRecord(mode, 'sprint');
    const fullRec = window.CTScoring.getModeRecord(mode, 'full');
    const survRec = window.CTScoring.getModeRecord(mode, 'survival');

    els.setupRecSprint.textContent = sprintRec > 0 ? `Record : ${sprintRec}/1000` : 'Aucun record';
    els.setupRecFull.textContent = fullRec > 0 ? `Record : ${fullRec}/1000` : 'Aucun record';
    els.setupRecSurvival.textContent = survRec > 0 ? `Record : ${survRec} d'affilée` : 'Aucun record';

    showView('setup');
  }

  function launchQuiz(mode, format, options = {}) {
    lastSessionConfig = { mode, format, options };
    showView('quiz');
    window.CTQuiz.start(mode, format, showResults, options);
  }

  function launchWeakSpotSession(muscleIds) {
    let targets = Array.isArray(muscleIds) ? [...new Set(muscleIds)] : [];
    if (window.CTData) {
      const { weakItems, unseenItems } = window.CTScoring.getAllMastery(window.CTData.MUSCLES);
      if (targets.length === 0) {
        targets = [...weakItems, ...unseenItems].map((i) => i.muscle.id);
      } else if (targets.length < 4) {
        const extraIds = [...weakItems, ...unseenItems]
          .map((i) => i.muscle.id)
          .filter((id) => !targets.includes(id));
        targets = [...targets, ...extraIds.slice(0, 4 - targets.length)];
      }
      if (targets.length === 0) {
        targets = window.CTData.MUSCLES.map((m) => m.id);
      }
    }
    launchQuiz('mixed', 'sprint', { targetMuscleIds: targets });
  }

  function showResults(summary) {
    els.resBadge.hidden = !summary.isNewRecord;
    els.resMode.textContent = `${summary.modeLabel} · ${summary.formatLabel}`;

    if (summary.format === 'survival') {
      els.resScore.textContent = String(summary.score);
      els.resScoreSub.textContent =
        summary.score > 1 ? "bonnes réponses d'affilée" : "bonne réponse d'affilée";
      els.resCorrect.textContent = `${summary.correctCount}`;
      if (els.resThirdLabel) els.resThirdLabel.textContent = 'Record';
      els.resBest.textContent = `${summary.best}`;
    } else {
      els.resScore.textContent = `${summary.score}`;
      els.resScoreSub.textContent = 'points sur 1000';
      els.resCorrect.textContent = `${summary.correctCount} / ${summary.totalQuestions}`;
      if (els.resThirdLabel) els.resThirdLabel.textContent = 'Bonus';
      els.resBest.textContent = `+${summary.speedBonusTotal || 0}`;
    }

    els.resAvgTime.textContent = window.CTScoring.formatAvgTime(
      summary.totalTimeSec,
      summary.answeredCount
    );

    // Liste "À revoir" (erreurs + réponses lentes > 10s)
    const log = Array.isArray(summary.questionLog) ? summary.questionLog : [];
    const toReview = log.filter((item) => !item.isCorrect || item.isSlow);
    lastWeakMuscleIds = [...new Set(toReview.map((item) => item.muscleId))];

    if (els.resReviewSection && els.resReviewList) {
      if (toReview.length > 0) {
        els.resReviewSection.hidden = false;
        const errCount = toReview.filter((i) => !i.isCorrect).length;
        const slowCount = toReview.filter((i) => i.isSlow).length;
        const parts = [];
        if (errCount > 0) parts.push(`${errCount} erreur${errCount > 1 ? 's' : ''}`);
        if (slowCount > 0) parts.push(`${slowCount} réponse${slowCount > 1 ? 's' : ''} lente${slowCount > 1 ? 's' : ''}`);
        els.resReviewSummary.textContent = parts.join(' · ');

        const escapeHtml = window.CTData ? window.CTData.escapeHtml : (s) => String(s);
        els.resReviewList.innerHTML = toReview
          .map((item) => {
            const dotClass = item.isCorrect ? 'review-dot--slow' : 'review-dot--wrong';
            const timeStr = `${item.elapsedSec.toFixed(1).replace('.', ',')} s`;
            const detail = item.isCorrect
              ? `Juste, mais en ${timeStr} sur ${item.contextLabel}`
              : `Raté sur ${item.contextLabel} (tu as dit ${item.pickedLabel})`;
            return `
              <div class="review-row">
                <span class="review-dot ${dotClass}" aria-hidden="true"></span>
                <div class="review-row-copy">
                  <strong>${escapeHtml(item.muscleName)}</strong>
                  <span>${escapeHtml(detail)}</span>
                </div>
                <button type="button" class="review-fiche-btn" data-review-fiche="${escapeHtml(item.muscleId)}">
                  Fiche →
                </button>
              </div>
            `;
          })
          .join('');

        els.resReviewList.querySelectorAll('[data-review-fiche]').forEach((btn) => {
          btn.addEventListener('click', () => openMuscleFiche(btn.dataset.reviewFiche));
        });
      } else {
        els.resReviewSection.hidden = true;
        els.resReviewList.innerHTML = '';
      }
    }

    if (els.resTargetedBtn) {
      els.resTargetedBtn.hidden = lastWeakMuscleIds.length === 0;
      els.resRetry.classList.toggle('btn-primary', lastWeakMuscleIds.length === 0);
      els.resRetry.classList.toggle('btn-secondary', lastWeakMuscleIds.length > 0);
    }

    showView('results');
  }

  function bindNavigation() {
    // Cartes de l'accueil
    document.querySelectorAll('[data-nav-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.navMode;
        if (mode === 'flashcards') {
          showView('flashcards');
          window.CTFlashcards.open();
        } else if (mode === 'mixed_survival') {
          launchQuiz('mixed', 'survival');
        } else {
          openSetup(mode);
        }
      });
    });

    // Choix de longueur de session
    document.querySelectorAll('[data-session-format]').forEach((btn) => {
      btn.addEventListener('click', () => {
        launchQuiz(selectedMode, btn.dataset.sessionFormat);
      });
    });

    // Retour header
    els.backBtn.addEventListener('click', () => {
      if (currentView === 'quiz' && lastSessionConfig.mode !== 'mixed') {
        openSetup(lastSessionConfig.mode);
      } else {
        showView('home');
      }
    });

    // Barre d'onglets mobile
    if (els.bottomNavBtns) {
      els.bottomNavBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const tab = btn.dataset.tab;
          if (tab === 'home') {
            showView('home');
          } else if (tab === 'train') {
            openSetup(selectedMode);
          } else if (tab === 'progress') {
            showView('progress');
          }
        });
      });
    }

    if (els.homeWeakBtn) {
      els.homeWeakBtn.addEventListener('click', () => {
        launchWeakSpotSession();
      });
    }
    if (els.desktopWeakBtn) {
      els.desktopWeakBtn.addEventListener('click', () => {
        launchWeakSpotSession();
      });
    }

    // Navigation desktop top nav
    if (els.desktopNavBtns) {
      els.desktopNavBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const target = btn.dataset.desktopNav;
          if (target === 'home') {
            showView('home');
          } else if (target === 'flashcards') {
            showView('flashcards');
            window.CTFlashcards.open();
          } else if (target === 'progress') {
            showView('progress');
          } else {
            openSetup(target);
          }
        });
      });
    }

    // Fin de partie
    if (els.resTargetedBtn) {
      els.resTargetedBtn.addEventListener('click', () => {
        launchWeakSpotSession(lastWeakMuscleIds);
      });
    }
    els.resRetry.addEventListener('click', () => {
      launchQuiz(
        lastSessionConfig.mode,
        lastSessionConfig.format,
        lastSessionConfig.options || {}
      );
    });
    els.resHome.addEventListener('click', () => showView('home'));

    // Thème
    els.themeBtn.addEventListener('click', toggleTheme);
    window.addEventListener('storage', (event) => {
      if (event.key === THEME_STORAGE_KEY) {
        applyColorScheme(getStoredScheme());
      }
    });
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      applyColorScheme(getStoredScheme());
    });

    // Raccourcis clavier contextuels
    document.addEventListener('keydown', (event) => {
      if (currentView === 'quiz') {
        window.CTQuiz.handleKeydown(event);
      } else if (currentView === 'flashcards') {
        window.CTFlashcards.handleKeydown(event);
      }
    });
  }

  function openMuscleFiche(muscleId) {
    showView('flashcards');
    if (muscleId && window.CTFlashcards.openMuscle) {
      window.CTFlashcards.openMuscle(muscleId);
    } else {
      window.CTFlashcards.open();
    }
  }

  function init() {
    cacheElements();
    applyColorScheme(getStoredScheme());
    window.CTQuiz.init();
    window.CTFlashcards.init();
    bindNavigation();
    showView('home');
  }

  window.CTApp = {
    openMuscleFiche
  };

  document.addEventListener('DOMContentLoaded', init);
})();
