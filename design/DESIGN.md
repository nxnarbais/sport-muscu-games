# Cross-Training Quiz: design refresh

Mockups (open the `.dc.html` files in a browser as visual reference; `{{ }}` holes and `<sc-for>` are mockup templating, not code to copy):

| File | Screen |
|---|---|
| Main.dc.html | Home (mobile) |
| Quiz.dc.html | Multiple choice with feedback (mobile) |
| Anatomie.dc.html | Anatomy Face / Dos (mobile) |
| Resultats.dc.html | Results and weak spots (mobile) |
| Flashcards.dc.html | Flashcards, dark theme (mobile) |
| Web.dc.html | Desktop dashboard (>= 1024px) |

Canvas: https://claude.ai/artifact/YEqks5TPoN4s9pQcUnsV2P

## Tokens

### Color (light)

| Token | Value | Use |
|---|---|---|
| sand | #f8f7f3 | Page background |
| white | #ffffff | Cards, raised surfaces |
| border | #dce3e3 | 1px hairlines (never a control's only edge) |
| ink | #172126 | Text |
| slate | #617078 | Secondary text |
| primary | #087e8b | Main buttons, links, eyebrows, correct answers |
| primary-hover | #066570 | Hover |
| seafoam | #ddf4f0 | Correct-answer fill, icon tiles |
| coral | #f26b5b | Wrong answers / "à revoir" only. Text on coral is ink or ocean, never white |
| coral-soft | #fdeeec | Wrong-answer fill |
| ocean | #0b2530 | Dark ground (Survie banner, records, dark theme) |
| wave | #20b8b0 | Accent on ocean only, never text on light grounds |

### Dark theme

Ground ocean #0b2530, cards #12323e with 1px #ffffff24 border, text white / sand, secondary #ddf4f0, accent wave, wrong coral.

### Type

Inter (400 to 800) for UI, JetBrains Mono for numbers that count (scores, timers, 4 / 10).

- h1 screen title: 28 to 30px / 800 / -0.75px
- display (web hero): 48px / 800 / -1.2px
- card title: 15 to 20px / 700
- body: 15 to 16px, slate for secondary
- eyebrow: 12px / 600 / uppercase / 0.6px tracking, primary

### Shape and spacing

Radius 8 buttons, 12 tiles and options, 16 big cards, 9999 pills. Borders not shadows (shadow max `0 1px 2px #0000000d`). Screen padding 20px, stack gap 16px. Touch targets >= 44px, primary buttons 52px tall.

## Rules

- No emoji anywhere: 2px-stroke inline SVG icons.
- Correct = primary + seafoam + check icon; wrong = coral + coral-soft + cross icon. Always paired with a label or icon, never color alone.
- Transitions: color and border only, 150 to 200ms; respect prefers-reduced-motion.

## New behaviour implied by the mockups

1. Per-muscle mastery in localStorage (right/wrong per muscle, % shown on Home ring, Results "À revoir", web grid). Thresholds: >= 80 maîtrisé, 50 to 79 en cours, < 50 à revoir.
2. Results list of missed or slow (> 10 s) answers, and a "Rejouer en ciblant mes erreurs" session drawing from them.
3. Flashcards "À revoir" / "Je savais" buttons storing a status per card; swipe left/right does the same.
4. Quiz feedback shows both the picked and correct option, plus a "Voir la fiche" link to the muscle's flashcard.
5. Segmented progress bar (correct / wrong / current / upcoming) and a speed-bonus bar.
6. Bottom tab bar on mobile (Accueil, S'entraîner, Progrès); top nav + dashboard layout from 1024px instead of the centred 480px column.
