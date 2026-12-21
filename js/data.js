(() => {
  'use strict';

  const MUSCLES = [
    {
      id: 'trapeze',
      name: 'Trapèze',
      region: 'upper',
      primaryView: 'back',
      views: ['back', 'front'],
      location: 'Dos (haut du dos et nuque, visible aussi sur le haut de face)',
      role: 'Élève, rapproche et stabilise les omoplates et les épaules.'
    },
    {
      id: 'deltoide',
      name: 'Deltoïde',
      region: 'upper',
      primaryView: 'front',
      views: ['front', 'back'],
      location: 'Face & Dos (galbe de l’épaule)',
      role: 'Permet l’élévation et les mouvements du bras dans toutes les directions.'
    },
    {
      id: 'pectoraux',
      name: 'Pectoraux',
      region: 'upper',
      primaryView: 'front',
      views: ['front'],
      location: 'Face (poitrine / thorax)',
      role: 'Assurent la poussée des bras vers l’avant et le rapprochement des bras.'
    },
    {
      id: 'grand_dorsal',
      name: 'Grand dorsal',
      region: 'upper',
      primaryView: 'back',
      views: ['back'],
      location: 'Dos (largeur du milieu et bas du dos)',
      role: 'Assure le tirage des bras vers le bas et vers l’arrière.'
    },
    {
      id: 'biceps',
      name: 'Biceps',
      region: 'upper',
      primaryView: 'front',
      views: ['front'],
      location: 'Face (avant du bras)',
      role: 'Fléchit le coude et participe aux mouvements de tirage.'
    },
    {
      id: 'triceps',
      name: 'Triceps',
      region: 'upper',
      primaryView: 'back',
      views: ['back'],
      location: 'Dos (arrière du bras)',
      role: 'Tend le coude et intervient dans tous les mouvements de poussée (pompes, burpees).'
    },
    {
      id: 'grand_droit',
      name: "Grand droit de l'abdomen",
      region: 'core',
      primaryView: 'front',
      views: ['front'],
      location: 'Face (centre du ventre)',
      role: 'Fléchit le tronc et assure le gainage de la sangle abdominale.'
    },
    {
      id: 'obliques',
      name: 'Obliques',
      region: 'core',
      primaryView: 'front',
      views: ['front'],
      location: 'Face (côtés de l’abdomen / taille)',
      role: 'Assurent les rotations, inclinaisons latérales et la stabilité du tronc.'
    },
    {
      id: 'fessiers',
      name: 'Fessiers',
      region: 'lower',
      primaryView: 'back',
      views: ['back'],
      location: 'Dos (bassin / fesses)',
      role: 'Étendent la hanche, stabilisent le bassin et donnent la puissance de poussée.'
    },
    {
      id: 'ischio_jambiers',
      name: 'Ischio-jambiers',
      region: 'lower',
      primaryView: 'back',
      views: ['back'],
      location: 'Dos (arrière de la cuisse)',
      role: 'Fléchissent le genou et participent à l’extension de la hanche.'
    },
    {
      id: 'quadriceps',
      name: 'Quadriceps',
      region: 'lower',
      primaryView: 'front',
      views: ['front'],
      location: 'Face (avant de la cuisse)',
      role: 'Étendent le genou et assurent la poussée dans les flexions et sauts.'
    },
    {
      id: 'gastrocnemien',
      name: 'Gastrocnémien (mollet)',
      region: 'lower',
      primaryView: 'back',
      views: ['back', 'front'],
      location: 'Dos (arrière de la jambe, léger contour de face)',
      role: 'Permet l’extension de la cheville (monter sur la pointe des pieds et sauter).'
    }
  ];

  const EXERCISES = [
    // Renforcement (15)
    {
      id: 'curl',
      name: 'Curl',
      category: 'renforcement',
      primaryMuscles: ['biceps'],
      secondaryMuscles: ['deltoide'],
      description: 'Flexion des coudes près du buste pour ramener la charge vers les épaules.'
    },
    {
      id: 'rowing',
      name: 'Rowing',
      category: 'renforcement',
      primaryMuscles: ['grand_dorsal', 'trapeze', 'biceps'],
      secondaryMuscles: ['deltoide'],
      description: 'Buste penché dos plat, tirer la charge vers le nombril en serrant les omoplates.'
    },
    {
      id: 'tirage_horizontal',
      name: 'Tirage horizontal',
      category: 'renforcement',
      primaryMuscles: ['grand_dorsal', 'trapeze', 'biceps'],
      secondaryMuscles: ['deltoide'],
      description: 'Tirage à l’horizontale (élastique ou poulie) en gardant le buste droit et gainé.'
    },
    {
      id: 'squat',
      name: 'Squat',
      category: 'renforcement',
      primaryMuscles: ['quadriceps', 'fessiers'],
      secondaryMuscles: ['ischio_jambiers', 'grand_droit'],
      description: "Flexion des genoux et des hanches en gardant le dos droit, comme pour s'asseoir."
    },
    {
      id: 'fente',
      name: 'Fente',
      category: 'renforcement',
      primaryMuscles: ['quadriceps', 'fessiers', 'ischio_jambiers'],
      secondaryMuscles: ['grand_droit', 'gastrocnemien'],
      description: 'Un grand pas en avant puis flexion des deux genoux à 90°, buste vertical.'
    },
    {
      id: 'chaise',
      name: 'Chaise',
      category: 'renforcement',
      primaryMuscles: ['quadriceps'],
      secondaryMuscles: ['fessiers', 'gastrocnemien'],
      description: 'Maintien statique dos collé au mur, cuisses parallèles au sol et genoux à 90°.'
    },
    {
      id: 'pompes',
      name: 'Pompes',
      category: 'renforcement',
      primaryMuscles: ['pectoraux', 'triceps', 'deltoide'],
      secondaryMuscles: ['grand_droit'],
      description: 'Mains largeur d’épaules, fléchir les coudes pour descendre la poitrine près du sol en gardant le corps gainé.'
    },
    {
      id: 'dips',
      name: 'Dips',
      category: 'renforcement',
      primaryMuscles: ['triceps', 'pectoraux'],
      secondaryMuscles: ['deltoide'],
      description: 'En appui sur un banc ou des barres parallèles, fléchir les coudes vers l’arrière puis pousser pour remonter.'
    },
    {
      id: 'gainage_lateral',
      name: 'Gainage latéral',
      category: 'renforcement',
      primaryMuscles: ['obliques'],
      secondaryMuscles: ['grand_droit', 'deltoide', 'fessiers'],
      description: 'En appui sur un avant-bras et le côté des pieds, maintenir le bassin aligné sans le laisser tomber.'
    },
    {
      id: 'russian_twist',
      name: 'Russian twist',
      category: 'renforcement',
      primaryMuscles: ['obliques', 'grand_droit'],
      secondaryMuscles: ['quadriceps'],
      description: 'Assis en équilibre fessier, buste incliné, effectuer des rotations contrôlées du tronc de gauche à droite.'
    },
    {
      id: 'burpees',
      name: 'Burpees',
      category: 'renforcement',
      primaryMuscles: ['pectoraux', 'quadriceps', 'fessiers'],
      secondaryMuscles: ['triceps', 'deltoide', 'grand_droit', 'gastrocnemien'],
      description: 'Enchaînement complet : squat, passage en planche/pompe, retour groupé et saut vertical.'
    },
    {
      id: 'tractions',
      name: 'Tractions',
      category: 'renforcement',
      primaryMuscles: ['grand_dorsal', 'biceps', 'trapeze'],
      secondaryMuscles: ['grand_droit', 'deltoide'],
      description: 'Suspendu à une barre fixe, hisser le menton au-dessus de la barre par la force du dos et des bras.'
    },
    {
      id: 'shrugs',
      name: 'Shrugs',
      category: 'renforcement',
      primaryMuscles: ['trapeze'],
      secondaryMuscles: ['deltoide'],
      description: 'Haussement des épaules vers les oreilles, bras tendus le long du corps.'
    },
    {
      id: 'elevation_frontale',
      name: 'Élévation frontale',
      category: 'renforcement',
      primaryMuscles: ['deltoide'],
      secondaryMuscles: ['trapeze', 'pectoraux'],
      description: 'Lever les bras tendus devant soi jusqu’à hauteur des épaules sans cambrer le dos.'
    },
    {
      id: 'elevation_mollets',
      name: 'Élévation sur la pointe des pieds',
      category: 'renforcement',
      primaryMuscles: ['gastrocnemien'],
      secondaryMuscles: ['quadriceps'],
      description: 'Monter haut sur la pointe des pieds en contrôlant la descente.'
    },

    // Cardio / Pliométrie (5)
    {
      id: 'jumping_jack',
      name: 'Jumping jack',
      category: 'cardio',
      primaryMuscles: ['deltoide', 'gastrocnemien', 'quadriceps'],
      secondaryMuscles: ['fessiers', 'trapeze'],
      description: 'Sauts rythmés en écartant simultanément les jambes et en levant les bras au-dessus de la tête.'
    },
    {
      id: 'montee_genoux',
      name: 'Montée de genoux',
      category: 'cardio',
      primaryMuscles: ['quadriceps', 'grand_droit', 'gastrocnemien'],
      secondaryMuscles: ['fessiers', 'obliques'],
      description: 'Course dynamique sur place en montant rapidement les genoux à hauteur des hanches.'
    },
    {
      id: 'talon_fesse',
      name: 'Talon-fesse',
      category: 'cardio',
      primaryMuscles: ['ischio_jambiers', 'gastrocnemien'],
      secondaryMuscles: ['quadriceps', 'fessiers'],
      description: 'Course rythmée sur place en ramenant alternativement les talons vers les fessiers.'
    },
    {
      id: 'pas_patineur',
      name: 'Pas du patineur',
      category: 'cardio',
      primaryMuscles: ['fessiers', 'quadriceps', 'gastrocnemien'],
      secondaryMuscles: ['ischio_jambiers', 'obliques'],
      description: 'Bonds latéraux alternés d’un pied sur l’autre avec réception fléchie et stable.'
    },
    {
      id: 'corde_sauter',
      name: 'Corde à sauter',
      category: 'cardio',
      primaryMuscles: ['gastrocnemien', 'quadriceps'],
      secondaryMuscles: ['deltoide', 'grand_droit', 'triceps'],
      description: 'Petits rebonds rapides et réguliers sur l’avant-pied en tournant la corde avec les poignets.'
    }
  ];

  const MUSCLES_BY_ID = Object.fromEntries(MUSCLES.map((m) => [m.id, m]));
  const EXERCISES_BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

  function getMuscle(id) {
    return MUSCLES_BY_ID[id] || null;
  }

  function getMuscleName(id) {
    return MUSCLES_BY_ID[id] ? MUSCLES_BY_ID[id].name : id;
  }

  function getExercise(id) {
    return EXERCISES_BY_ID[id] || null;
  }

  function getExercisesForMuscle(muscleId, includeSecondary = false) {
    const primary = EXERCISES.filter((ex) => ex.primaryMuscles.includes(muscleId));
    if (!includeSecondary) return primary;
    const secondary = EXERCISES.filter(
      (ex) => !ex.primaryMuscles.includes(muscleId) && ex.secondaryMuscles.includes(muscleId)
    );
    return [...primary, ...secondary];
  }

  function shuffle(array) {
    const copy = array.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  window.CTData = {
    MUSCLES,
    EXERCISES,
    MUSCLES_BY_ID,
    EXERCISES_BY_ID,
    getMuscle,
    getMuscleName,
    getExercise,
    getExercisesForMuscle,
    shuffle,
    escapeHtml
  };
})();
