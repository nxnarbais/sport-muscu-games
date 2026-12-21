(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  /**
   * Silhouette anatomique vectorielle symétrique (viewBox 0 0 260 520, centre x=130).
   * Chaque muscle est regroupé dans un <g class="muscle-zone" data-muscle-id="...">
   * comprenant les deux côtés symétriques pour une surbrillance et un clic unifiés.
   */
  function getSilhouetteMarkup() {
    return `
      <g class="body-silhouette" aria-hidden="true">
        <!-- Tête -->
        <ellipse cx="130" cy="40" rx="19" ry="23" />
        <!-- Cou -->
        <path d="M120 61 L120 82 L140 82 L140 61 Z" />
        <!-- Tronc + Bassin -->
        <path d="
          M86 86
          Q108 79 130 79
          Q152 79 174 86
          L182 108
          L175 162
          L169 218
          Q176 238 176 258
          L130 270
          L84 258
          Q84 238 91 218
          L85 162
          L78 108
          Z
        " />
        <!-- Bras gauche -->
        <path d="
          M86 87
          Q64 90 60 116
          L54 176
          L41 244
          Q36 258 41 273
          Q47 281 55 274
          L61 250
          L74 185
          L85 130
          Z
        " />
        <!-- Bras droit -->
        <path d="
          M174 87
          Q196 90 200 116
          L206 176
          L219 244
          Q224 258 219 273
          Q213 281 205 274
          L199 250
          L186 185
          L175 130
          Z
        " />
        <!-- Jambe gauche -->
        <path d="
          M84 254
          L127 266
          L122 372
          L118 400
          L114 476
          L118 498
          Q108 506 90 503
          Q81 500 84 491
          L92 475
          L84 416
          L86 372
          L81 304
          Z
        " />
        <!-- Jambe droite -->
        <path d="
          M176 254
          L133 266
          L138 372
          L142 400
          L146 476
          L142 498
          Q152 506 170 503
          Q179 500 176 491
          L168 475
          L176 416
          L174 372
          L179 304
          Z
        " />
      </g>
    `;
  }

  function getFrontMusclesMarkup() {
    return `
      <!-- Trapèze (haut Face) -->
      <g class="muscle-zone" data-muscle-id="trapeze">
        <path class="muscle-hit" d="M84 91 Q105 78 120 68 L120 88 L88 94 Z" />
        <path class="muscle-hit" d="M176 91 Q155 78 140 68 L140 88 L172 94 Z" />
        <path class="muscle-shape" d="M88 91 Q107 80 119 71 L120 87 L92 93 Z" />
        <path class="muscle-shape" d="M172 91 Q153 80 141 71 L140 87 L168 93 Z" />
      </g>

      <!-- Deltoïde (Face) -->
      <g class="muscle-zone" data-muscle-id="deltoide">
        <path class="muscle-shape" d="M87 89 Q65 92 61 116 Q60 128 70 134 Q82 126 86 108 Z" />
        <path class="muscle-shape" d="M173 89 Q195 92 199 116 Q200 128 190 134 Q178 126 174 108 Z" />
      </g>

      <!-- Pectoraux -->
      <g class="muscle-zone" data-muscle-id="pectoraux">
        <path class="muscle-shape" d="M89 96 Q109 92 128 100 L128 139 Q109 144 90 136 Q84 118 89 96 Z" />
        <path class="muscle-shape" d="M171 96 Q151 92 132 100 L132 139 Q151 144 170 136 Q176 118 171 96 Z" />
      </g>

      <!-- Biceps -->
      <g class="muscle-zone" data-muscle-id="biceps">
        <path class="muscle-shape" d="M62 130 Q74 127 79 139 Q77 166 68 183 Q57 179 56 158 Q57 140 62 130 Z" />
        <path class="muscle-shape" d="M198 130 Q186 127 181 139 Q183 166 192 183 Q203 179 204 158 Q203 140 198 130 Z" />
      </g>

      <!-- Grand droit de l'abdomen -->
      <g class="muscle-zone" data-muscle-id="grand_droit">
        <path class="muscle-shape" d="M113 146 L147 146 L145 232 Q130 238 115 232 Z" />
        <line class="muscle-detail" x1="130" y1="147" x2="130" y2="233" />
        <line class="muscle-detail" x1="114" y1="168" x2="146" y2="168" />
        <line class="muscle-detail" x1="114" y1="190" x2="146" y2="190" />
        <line class="muscle-detail" x1="115" y1="212" x2="145" y2="212" />
      </g>

      <!-- Obliques -->
      <g class="muscle-zone" data-muscle-id="obliques">
        <path class="muscle-hit" d="M86 144 L111 146 L112 232 L92 224 Q85 186 86 144 Z" />
        <path class="muscle-hit" d="M174 144 L149 146 L148 232 L168 224 Q175 186 174 144 Z" />
        <path class="muscle-shape" d="M89 146 L110 148 L111 229 L94 221 Q88 185 89 146 Z" />
        <path class="muscle-shape" d="M171 146 L150 148 L149 229 L166 221 Q172 185 171 146 Z" />
      </g>

      <!-- Quadriceps -->
      <g class="muscle-zone" data-muscle-id="quadriceps">
        <path class="muscle-shape" d="M86 254 Q108 260 125 270 L121 364 Q104 371 89 362 Q80 310 86 254 Z" />
        <path class="muscle-shape" d="M174 254 Q152 260 135 270 L139 364 Q156 371 171 362 Q180 310 174 254 Z" />
        <path class="muscle-detail" d="M104 268 Q103 316 105 360" fill="none" />
        <path class="muscle-detail" d="M156 268 Q157 316 155 360" fill="none" />
      </g>

      <!-- Gastrocnémien (léger contour Face) -->
      <g class="muscle-zone" data-muscle-id="gastrocnemien">
        <path class="muscle-hit" d="M83 394 Q90 392 95 404 L96 452 Q86 450 83 424 Z" />
        <path class="muscle-hit" d="M118 396 Q113 396 109 408 L108 448 Q116 446 118 422 Z" />
        <path class="muscle-hit" d="M177 394 Q170 392 165 404 L164 452 Q174 450 177 424 Z" />
        <path class="muscle-hit" d="M142 396 Q147 396 151 408 L152 448 Q144 446 142 422 Z" />
        <path class="muscle-shape" d="M85 397 Q91 398 94 409 L94 446 Q87 443 85 421 Z" />
        <path class="muscle-shape" d="M117 399 Q112 401 110 411 L110 443 Q115 440 117 420 Z" />
        <path class="muscle-shape" d="M175 397 Q169 398 166 409 L166 446 Q173 443 175 421 Z" />
        <path class="muscle-shape" d="M143 399 Q148 401 150 411 L150 443 Q145 440 143 420 Z" />
      </g>
    `;
  }

  function getBackMusclesMarkup() {
    return `
      <!-- Trapèze (Dos - losange caractéristique) -->
      <g class="muscle-zone" data-muscle-id="trapeze">
        <path class="muscle-shape" d="
          M122 68
          L138 68
          Q144 82 170 92
          Q165 110 152 126
          L130 166
          L108 126
          Q95 110 90 92
          Q116 82 122 68
          Z
        " />
        <line class="muscle-detail" x1="130" y1="74" x2="130" y2="162" />
      </g>

      <!-- Deltoïde (Dos) -->
      <g class="muscle-zone" data-muscle-id="deltoide">
        <path class="muscle-shape" d="M87 89 Q65 92 61 116 Q60 128 70 134 Q82 126 86 108 Z" />
        <path class="muscle-shape" d="M173 89 Q195 92 199 116 Q200 128 190 134 Q178 126 174 108 Z" />
      </g>

      <!-- Grand dorsal -->
      <g class="muscle-zone" data-muscle-id="grand_dorsal">
        <path class="muscle-shape" d="M87 124 Q98 126 109 138 L127 170 L127 210 Q105 212 94 202 Q83 166 87 124 Z" />
        <path class="muscle-shape" d="M173 124 Q162 126 151 138 L133 170 L133 210 Q155 212 166 202 Q177 166 173 124 Z" />
      </g>

      <!-- Triceps -->
      <g class="muscle-zone" data-muscle-id="triceps">
        <path class="muscle-shape" d="M62 130 Q74 128 79 140 Q76 168 67 185 Q56 181 56 158 Q57 140 62 130 Z" />
        <path class="muscle-shape" d="M198 130 Q186 128 181 140 Q184 168 193 185 Q204 181 204 158 Q203 140 198 130 Z" />
        <path class="muscle-detail" d="M67 137 L67 170" fill="none" />
        <path class="muscle-detail" d="M193 137 L193 170" fill="none" />
      </g>

      <!-- Fessiers -->
      <g class="muscle-zone" data-muscle-id="fessiers">
        <path class="muscle-shape" d="M92 216 Q112 212 128 223 L128 271 Q104 277 85 264 Q83 238 92 216 Z" />
        <path class="muscle-shape" d="M168 216 Q148 212 132 223 L132 271 Q156 277 175 264 Q177 238 168 216 Z" />
      </g>

      <!-- Ischio-jambiers -->
      <g class="muscle-zone" data-muscle-id="ischio_jambiers">
        <path class="muscle-shape" d="M86 275 Q106 280 125 277 L121 365 Q104 371 89 364 Q82 320 86 275 Z" />
        <path class="muscle-shape" d="M174 275 Q154 280 135 277 L139 365 Q156 371 171 364 Q178 320 174 275 Z" />
        <path class="muscle-detail" d="M105 284 L105 360" fill="none" />
        <path class="muscle-detail" d="M155 284 L155 360" fill="none" />
      </g>

      <!-- Gastrocnémien (mollet - Dos) -->
      <g class="muscle-zone" data-muscle-id="gastrocnemien">
        <path class="muscle-shape" d="M88 394 Q102 387 116 396 Q120 426 111 452 Q101 460 93 452 Q83 426 88 394 Z" />
        <path class="muscle-shape" d="M172 394 Q158 387 144 396 Q140 426 149 452 Q159 460 167 452 Q177 426 172 394 Z" />
        <path class="muscle-detail" d="M102 394 L102 440" fill="none" />
        <path class="muscle-detail" d="M158 394 L158 440" fill="none" />
      </g>
    `;
  }

  const ZONE_ARIA_LABELS = {
    trapeze: 'Haut du dos et nuque',
    deltoide: 'Galbe de l’épaule',
    pectoraux: 'Poitrine / thorax',
    grand_dorsal: 'Milieu et largeur du dos',
    biceps: 'Avant du bras',
    triceps: 'Arrière du bras',
    grand_droit: 'Centre de l’abdomen',
    obliques: 'Côtés de l’abdomen / taille',
    fessiers: 'Bassin / fesses',
    ischio_jambiers: 'Arrière de la cuisse',
    quadriceps: 'Avant de la cuisse',
    gastrocnemien: 'Arrière de la jambe'
  };

  function buildSVG(view, interactive, compact) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 260 520');
    svg.setAttribute('class', `body-svg${compact ? ' body-svg--compact' : ''}${interactive ? ' body-svg--interactive' : ''}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', view === 'front' ? 'Schéma anatomique vue de face' : 'Schéma anatomique vue de dos');

    svg.innerHTML =
      getSilhouetteMarkup() +
      (view === 'front' ? getFrontMusclesMarkup() : getBackMusclesMarkup());

    if (interactive) {
      svg.querySelectorAll('.muscle-zone').forEach((zone) => {
        const id = zone.dataset.muscleId;
        zone.setAttribute('role', 'button');
        zone.setAttribute('tabindex', '0');
        zone.setAttribute('aria-label', ZONE_ARIA_LABELS[id] || 'Zone musculaire');
      });
    }

    return svg;
  }

  /**
   * Monte le schéma anatomique dans un conteneur et renvoie un contrôleur.
   */
  function mount(container, options = {}) {
    let currentView = options.view || 'front';
    const interactive = options.interactive !== false;
    const compact = Boolean(options.compact);
    const onSelect = typeof options.onSelect === 'function' ? options.onSelect : null;
    let locked = false;
    const highlights = new Map(); // muscleId -> state ('highlighted' | 'correct' | 'wrong')
    let dimOthers = false;

    function applyHighlights(svg) {
      const zones = svg.querySelectorAll('.muscle-zone');
      zones.forEach((zone) => {
        const id = zone.dataset.muscleId;
        zone.classList.remove('is-highlighted', 'is-correct', 'is-wrong', 'is-dimmed');
        const state = highlights.get(id);
        if (state) {
          zone.classList.add(`is-${state}`);
        } else if (dimOthers && highlights.size > 0) {
          zone.classList.add('is-dimmed');
        }
      });
    }

    function handleActivate(zone) {
      if (!interactive || locked || !onSelect) return;
      const muscleId = zone.dataset.muscleId;
      if (muscleId) {
        onSelect(muscleId, currentView);
      }
    }

    function render() {
      container.innerHTML = '';
      const svg = buildSVG(currentView, interactive, compact);

      if (interactive) {
        svg.addEventListener('click', (event) => {
          const zone = event.target.closest('.muscle-zone');
          if (zone) handleActivate(zone);
        });

        svg.addEventListener('keydown', (event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          const zone = event.target.closest('.muscle-zone');
          if (zone) {
            event.preventDefault();
            handleActivate(zone);
          }
        });
      }

      if (locked) {
        svg.classList.add('is-locked');
      }

      applyHighlights(svg);
      container.appendChild(svg);
    }

    if (options.highlightMuscle) {
      highlights.set(options.highlightMuscle, 'highlighted');
      dimOthers = true;
    }

    render();

    return {
      setView(view) {
        if (view !== 'front' && view !== 'back') return;
        currentView = view;
        render();
      },
      getView() {
        return currentView;
      },
      highlight(muscleId, state = 'highlighted', shouldDimOthers = false) {
        highlights.set(muscleId, state);
        if (shouldDimOthers) dimOthers = true;
        const svg = container.querySelector('svg');
        if (svg) applyHighlights(svg);
      },
      clearHighlights() {
        highlights.clear();
        dimOthers = false;
        const svg = container.querySelector('svg');
        if (svg) applyHighlights(svg);
      },
      setLocked(isLocked) {
        locked = Boolean(isLocked);
        const svg = container.querySelector('svg');
        if (svg) svg.classList.toggle('is-locked', locked);
      },
      getElement() {
        return container.querySelector('svg');
      }
    };
  }

  window.CTBodySVG = {
    mount
  };
})();
