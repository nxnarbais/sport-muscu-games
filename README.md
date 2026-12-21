# Cross-Training Quiz (MVP)

Application web statique **mobile-first** de révision pour l'évaluation écrite de fin de cycle d'EPS (lycée, activité cross-training).

Zéro framework, zéro étape de build, zéro backend : tout fonctionne en HTML5 / CSS3 / JavaScript ES6+ Vanilla avec persistance des records personnels dans `localStorage`.

## Fonctionnalités

- **12 muscles** au programme (Trapèze, Deltoïde, Pectoraux, Grand dorsal, Biceps, Triceps, Grand droit de l'abdomen, Obliques, Fessiers, Ischio-jambiers, Quadriceps, Gastrocnémien).
- **20 exercices** (15 renforcement + 5 cardio/pliométrie) avec muscles principaux, secondaires et description courte.
- **4 modes + Mode Survie mixte** :
  - **Anatomie** : schéma vectoriel interactif Face / Dos avec bascule automatique sur la bonne vue en cas d'erreur.
  - **Exercice → Muscle (QCM)** : 4 choix garantis sans ambiguïté (jamais deux muscles principaux du même exercice dans les choix).
  - **Muscle → Exercice (QCM)** : 4 choix d'exercices.
  - **Flashcards** : révision libre avec cartes 3D (`Muscle → Infos`, `Exercice → Muscles`, `Mixte`).
  - **Mode Survie (∞)** : mélange des 3 quiz, 1 erreur = fin de partie.
- **Formats de session** : Sprint (10 questions, /1000 pts), Complet (20 questions, /1000 pts), Survie (∞).
- **Scoring vitesse + justesse** : 70 % justesse + jusqu'à 30 % bonus vitesse (≤ 3 s max, décroissance linéaire jusqu'à 15 s).
- **Thème sombre / clair** automatique selon le téléphone + bouton de bascule manuel.

## Structure du projet

```text
/
├── index.html          # Point d'entrée unique (SPA légère)
├── css/
│   └── style.css       # Styles mobile-first, thème sombre/clair, animations
├── js/
│   ├── data.js         # Données structurées (12 muscles, 20 exercices)
│   ├── svg-body.js     # SVG interactif Face/Dos + helpers de surbrillance
│   ├── scoring.js      # Calcul du score (vitesse + justesse) et localStorage
│   ├── flashcards.js   # Logique du mode flashcards
│   ├── quiz.js         # Logique QCM, anatomie cliquable et mode survie
│   └── app.js          # Navigation entre vues, thème et initialisation
└── README.md           # Instructions de déploiement GitHub Pages
```

## Tester en local

Ouvrir directement `index.html` dans un navigateur, ou lancer un petit serveur statique local :

```bash
python3 -m http.server 8080
```

Puis ouvrir `http://localhost:8080`.

## Déploiement sur GitHub Pages

1. Créer un dépôt GitHub (par exemple `cross-training-quiz`) et pousser tous les fichiers à la racine de la branche `main` :
   ```bash
   git init
   git add .
   git commit -m "Initial Cross-Training Quiz MVP"
   git branch -M main
   git remote add origin https://github.com/<votre-compte>/cross-training-quiz.git
   git push -u origin main
   ```
2. Dans le dépôt GitHub, ouvrir **Settings → Pages**.
3. Dans **Build and deployment → Source**, choisir **Deploy from a branch**.
4. Sélectionner la branche **`main`** et le dossier **`/ (root)`**, puis cliquer sur **Save**.
5. Après quelques dizaines de secondes, l'application est accessible en ligne à l'adresse :
   `https://<votre-compte>.github.io/cross-training-quiz/`
