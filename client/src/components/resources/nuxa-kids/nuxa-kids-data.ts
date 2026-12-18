export type KidsLang = "es" | "en" | "fr";
export type AgeBand = "5-7" | "8-10" | "11-13";
export type ReadingSkillId =
  | "auditory"
  | "vocabulary"
  | "memory"
  | "grammar"
  | "comprehension"
  | "inference"
  | "sequencing";

export interface ReadingExercise {
  id: string;
  ageBand: AgeBand;
  skill: ReadingSkillId;
  hasAudio?: boolean;
  audioText?: string;
  passage?: string;
  question: string;
  options: string[];
  correctIndex: number;
  feedbackCorrect: string;
  feedbackTryAgain: string;
  parentTip: string;
}

export interface KidsCopy {
  backToResources: string;
  badge: string;
  title: string;
  subtitle: string;
  description: string;
  enterCta: string;
  freeTag: string;
  noDataTag: string;
  profiles: {
    kids: { label: string; hint: string };
    parents: { label: string; hint: string };
    professionals: { label: string; hint: string };
  };
  readingModuleEyebrow: string;
  readingModuleTitle: string;
  readingModuleSubtitle: string;
  ageLabel: string;
  ageBands: Record<AgeBand, { label: string; stage: string }>;
  allSkillsLabel: string;
  skills: Record<ReadingSkillId, string>;
  listenButton: string;
  stopAudioButton: string;
  questionProgress: string;
  checkAnswer: string;
  nextExercise: string;
  retryExercise: string;
  parentNoteToggle: string;
  sessionCompleteTitle: string;
  sessionCompleteSubtitle: string;
  correctLabel: string;
  practicedSkillsLabel: string;
  restartSession: string;
  mathComingTitle: string;
  mathComingBadge: string;
  mathComingDesc: string;
  parentsTab: {
    title: string;
    badge: string;
    intro: string;
    cards: { title: string; text: string }[];
    boundaryTitle: string;
    boundaryText: string;
  };
  professionalsTab: {
    title: string;
    badge: string;
    intro: string;
    items: string[];
    boundaryTitle: string;
    boundaryText: string;
  };
}

export const kidsCopy: Record<KidsLang, KidsCopy> = {
  es: {
    backToResources: "Volver a Recursos Gratuitos",
    badge: "NUEVA UNIDAD INFANTIL Y FAMILIAR",
    title: "NUXA KIDS",
    subtitle: "Comprender cómo aprenden los niños.",
    description:
      "Un espacio gratuito para ayudar a las familias a comprender el desarrollo del lenguaje, la lectura, el razonamiento y las capacidades de aprendizaje de sus hijos.",
    enterCta: "Entrar en NUXA KIDS",
    freeTag: "Gratuito · Sin registro",
    noDataTag: "Sin datos personales de menores",
    profiles: {
      kids: { label: "Niños", hint: "Actividades interactivas" },
      parents: { label: "Padres", hint: "Guía y acompañamiento" },
      professionals: { label: "Profesionales", hint: "Evaluación especializada" },
    },
    readingModuleEyebrow: "Base psicolingüística · Referencia conceptual ITPA",
    readingModuleTitle: "Comprensión Lectora",
    readingModuleSubtitle:
      "Actividades educativas originales inspiradas en los procesos psicolingüísticos que intervienen en el lenguaje y la lectura.",
    ageLabel: "Elige la franja de edad",
    ageBands: {
      "5-7": { label: "5–7 años", stage: "Inicial" },
      "8-10": { label: "8–10 años", stage: "Consolidación" },
      "11-13": { label: "11–13 años", stage: "Razonamiento" },
    },
    allSkillsLabel: "Todas las áreas",
    skills: {
      auditory: "Comprensión auditiva",
      vocabulary: "Vocabulario y asociación",
      memory: "Memoria secuencial",
      grammar: "Integración gramatical",
      comprehension: "Frases y textos",
      inference: "Razonamiento e inferencias",
      sequencing: "Secuenciación narrativa",
    },
    listenButton: "Escuchar en voz alta",
    stopAudioButton: "Detener audio",
    questionProgress: "Actividad",
    checkAnswer: "Comprobar respuesta",
    nextExercise: "Siguiente actividad",
    retryExercise: "Intentar de nuevo",
    parentNoteToggle: "Nota orientativa para padres",
    sessionCompleteTitle: "¡Muy buen trabajo!",
    sessionCompleteSubtitle:
      "Habéis completado este bloque de actividades de Comprensión Lectora. Recordad que cada niño aprende a su propio ritmo.",
    correctLabel: "Aciertos en el primer intento",
    practicedSkillsLabel: "Procesos trabajados en esta sesión",
    restartSession: "Volver a practicar",
    mathComingTitle: "Comprensión Matemática",
    mathComingBadge: "Próximamente · Fase 4",
    mathComingDesc:
      "Enunciados matemáticos, identificación de datos, relaciones entre cantidades y resolución de problemas paso a paso.",
    parentsTab: {
      title: "Orientación para padres y familias",
      badge: "En preparación · Fase 3",
      intro:
        "Muy pronto añadiremos aquí la guía completa para familias. Mientras tanto, cada actividad de Comprensión Lectora ya incluye una nota práctica sobre qué proceso se entrena y cómo acompañarlo en casa.",
      cards: [
        {
          title: "Comprender antes de acelerar",
          text: "Leer rápido no siempre significa comprender. Observar cómo entiende palabras, frases y secuencias ayuda más que repetir lecturas mecánicas.",
        },
        {
          title: "Acompañar sin presión",
          text: "Celebrar el esfuerzo y comentar juntos por qué una respuesta tiene sentido fortalece la curiosidad y la seguridad del niño.",
        },
        {
          title: "Cuándo consultar",
          text: "Si las dificultades persisten en el tiempo o generan frustración en casa o en el colegio, conviene valorar una orientación profesional.",
        },
      ],
      boundaryTitle: "Finalidad educativa y orientativa",
      boundaryText:
        "Los ejercicios de NUXA KIDS son originales y tienen finalidad educativa. No reproducen pruebas estandarizadas como el ITPA ni emiten diagnósticos clínicos.",
    },
    professionalsTab: {
      title: "Evaluación Psicológica Profesional",
      badge: "Vía diferenciada · Fase 6",
      intro:
        "Esta área estará claramente separada de los ejercicios gratuitos y ofrecerá orientación sobre cuándo y cómo realizar una evaluación individual con un psicólogo o neuropsicólogo infantil cualificado.",
      items: [
        "Evaluación de procesos psicolingüísticos y comprensión lectora.",
        "Evaluación de capacidades cognitivas relacionadas con el aprendizaje y las matemáticas.",
        "Aplicación profesional de pruebas estandarizadas (como el ITPA cuando esté indicado), respetando siempre las licencias y requisitos legales.",
        "Interpretación clínica y elaboración de recomendaciones educativas personalizadas.",
      ],
      boundaryTitle: "Separación estricta respecto a los recursos gratuitos",
      boundaryText:
        "Las actividades interactivas de NUXA KIDS nunca sustituyen una evaluación psicométrica ni un informe clínico profesional.",
    },
  },
  en: {
    backToResources: "Back to Free Resources",
    badge: "NEW CHILDREN & FAMILY UNIT",
    title: "NUXA KIDS",
    subtitle: "Understanding how children learn.",
    description:
      "A free space to help families understand language development, reading, reasoning, and their children's learning abilities.",
    enterCta: "Open NUXA KIDS",
    freeTag: "Free · No sign-up",
    noDataTag: "No personal data collected from children",
    profiles: {
      kids: { label: "Children", hint: "Interactive activities" },
      parents: { label: "Parents", hint: "Guidance & support" },
      professionals: { label: "Professionals", hint: "Specialized assessment" },
    },
    readingModuleEyebrow: "Psycholinguistic foundation · ITPA conceptual model",
    readingModuleTitle: "Reading Comprehension",
    readingModuleSubtitle:
      "Original educational activities inspired by the psycholinguistic processes involved in language and reading.",
    ageLabel: "Choose age range",
    ageBands: {
      "5-7": { label: "Ages 5–7", stage: "Foundations" },
      "8-10": { label: "Ages 8–10", stage: "Building" },
      "11-13": { label: "Ages 11–13", stage: "Reasoning" },
    },
    allSkillsLabel: "All areas",
    skills: {
      auditory: "Auditory comprehension",
      vocabulary: "Vocabulary & association",
      memory: "Sequential memory",
      grammar: "Grammatical integration",
      comprehension: "Sentences & texts",
      inference: "Reasoning & inferences",
      sequencing: "Narrative sequencing",
    },
    listenButton: "Listen aloud",
    stopAudioButton: "Stop audio",
    questionProgress: "Activity",
    checkAnswer: "Check answer",
    nextExercise: "Next activity",
    retryExercise: "Try again",
    parentNoteToggle: "Parent guidance note",
    sessionCompleteTitle: "Great job!",
    sessionCompleteSubtitle:
      "You completed this Reading Comprehension set. Remember that every child develops at their own pace.",
    correctLabel: "Correct on first try",
    practicedSkillsLabel: "Processes practiced in this session",
    restartSession: "Practice again",
    mathComingTitle: "Mathematical Comprehension",
    mathComingBadge: "Coming soon · Phase 4",
    mathComingDesc:
      "Understanding math word problems, identifying key data, quantity relationships, and step-by-step problem solving.",
    parentsTab: {
      title: "Guidance for Parents and Families",
      badge: "In progress · Phase 3",
      intro:
        "A full family guide will soon live here. Meanwhile, every Reading Comprehension activity already includes a short parent note explaining the skill practiced and how to support it at home.",
      cards: [
        {
          title: "Understanding before speed",
          text: "Reading fast does not always mean understanding. Noticing how a child grasps words, sentences, and sequences helps more than mechanical repetition.",
        },
        {
          title: "Support without pressure",
          text: "Praising effort and talking through why an answer makes sense builds curiosity and confidence.",
        },
        {
          title: "When to seek advice",
          text: "If difficulties persist over time or cause frustration at home or school, consulting a child psychologist or neuropsychologist is helpful.",
        },
      ],
      boundaryTitle: "Educational and orientative purpose",
      boundaryText:
        "NUXA KIDS exercises are original educational activities. They do not reproduce standardized tests like the ITPA and do not issue clinical diagnoses.",
    },
    professionalsTab: {
      title: "Professional Psychological Assessment",
      badge: "Dedicated pathway · Phase 6",
      intro:
        "This pathway is strictly separated from the free exercises and provides guidance on individual assessment with a qualified child psychologist or neuropsychologist.",
      items: [
        "Assessment of psycholinguistic processes and reading comprehension.",
        "Assessment of cognitive learning abilities and mathematical difficulties.",
        "Licensed professional administration of standardized psychometric tests (such as the ITPA when indicated).",
        "Clinical interpretation and personalized educational recommendations.",
      ],
      boundaryTitle: "Clear separation from free resources",
      boundaryText:
        "Free interactive activities in NUXA KIDS never replace a formal psychometric evaluation or clinical report.",
    },
  },
  fr: {
    backToResources: "Retour aux Ressources Gratuites",
    badge: "NOUVELLE UNITÉ ENFANTS ET FAMILLES",
    title: "NUXA KIDS",
    subtitle: "Comprendre comment les enfants apprennent.",
    description:
      "Un espace gratuit pour aider les familles à comprendre le développement du langage, la lecture, le raisonnement et les capacités d'apprentissage de leurs enfants.",
    enterCta: "Accéder à NUXA KIDS",
    freeTag: "Gratuit · Sans inscription",
    noDataTag: "Aucune donnée personnelle d'enfant collectée",
    profiles: {
      kids: { label: "Enfants", hint: "Activités interactives" },
      parents: { label: "Parents", hint: "Repères et accompagnement" },
      professionals: { label: "Professionnels", hint: "Évaluation spécialisée" },
    },
    readingModuleEyebrow: "Base psycholinguistique · Modèle conceptuel ITPA",
    readingModuleTitle: "Compréhension en Lecture",
    readingModuleSubtitle:
      "Activités éducatives originales inspirées des processus psycholinguistiques impliqués dans le langage et la lecture.",
    ageLabel: "Choisissez la tranche d'âge",
    ageBands: {
      "5-7": { label: "5–7 ans", stage: "Débutant" },
      "8-10": { label: "8–10 ans", stage: "Consolidation" },
      "11-13": { label: "11–13 ans", stage: "Raisonnement" },
    },
    allSkillsLabel: "Tous les domaines",
    skills: {
      auditory: "Compréhension auditive",
      vocabulary: "Vocabulaire et association",
      memory: "Mémoire séquentielle",
      grammar: "Intégration grammaticale",
      comprehension: "Phrases et textes",
      inference: "Raisonnement et inférences",
      sequencing: "Séquençage narratif",
    },
    listenButton: "Écouter à voix haute",
    stopAudioButton: "Arrêter l'audio",
    questionProgress: "Activité",
    checkAnswer: "Vérifier la réponse",
    nextExercise: "Activité suivante",
    retryExercise: "Réessayer",
    parentNoteToggle: "Note d'accompagnement pour les parents",
    sessionCompleteTitle: "Très beau travail !",
    sessionCompleteSubtitle:
      "Vous avez terminé cette série de Compréhension en Lecture. Chaque enfant progresse à son propre rythme.",
    correctLabel: "Bonnes réponses du premier coup",
    practicedSkillsLabel: "Processus travaillés dans cette séance",
    restartSession: "Rejouer cette série",
    mathComingTitle: "Compréhension Mathématique",
    mathComingBadge: "Bientôt disponible · Phase 4",
    mathComingDesc:
      "Compréhension d'énoncés, identification des données, relations entre quantités et résolution de problèmes étape par étape.",
    parentsTab: {
      title: "Orientation pour les parents et les familles",
      badge: "En préparation · Phase 3",
      intro:
        "Un guide complet pour les familles sera bientôt disponible ici. En attendant, chaque activité de lecture inclut déjà une note pratique expliquant la compétence travaillée.",
      cards: [
        {
          title: "Comprendre avant d'aller vite",
          text: "Lire vite ne garantit pas de bien comprendre. Observer comment l'enfant saisit les mots et les phrases aide davantage que la répétition mécanique.",
        },
        {
          title: "Accompagner sans pression",
          text: "Valoriser l'effort et expliquer ensemble pourquoi une réponse fonctionne renforce la confiance et la curiosité.",
        },
        {
          title: "Quand consulter",
          text: "Si les difficultés persistent ou créent de la frustration à la maison ou à l'école, un avis professionnel spécialisé est recommandé.",
        },
      ],
      boundaryTitle: "Finalité éducative et informative",
      boundaryText:
        "Les exercices de NUXA KIDS sont originaux et à visée éducative. Ils ne reproduisent pas de tests standardisés comme l'ITPA et ne posent aucun diagnostic clinique.",
    },
    professionalsTab: {
      title: "Évaluation Psychologique Professionnelle",
      badge: "Parcours dédié · Phase 6",
      intro:
        "Cet espace est clairement distinct des exercices gratuits et présente les possibilités d'évaluation individuelle avec un psychologue ou neuropsychologue de l'enfant qualifié.",
      items: [
        "Évaluation des processus psycholinguistiques et de la compréhension en lecture.",
        "Évaluation des capacités cognitives liées aux apprentissages et aux mathématiques.",
        "Passation professionnelle de tests standardisés (comme l'ITPA si indiqué), dans le respect des licences et exigences légales.",
        "Interprétation clinique et recommandations éducatives personnalisées.",
      ],
      boundaryTitle: "Séparation stricte avec les ressources gratuites",
      boundaryText:
        "Les activités gratuites de NUXA KIDS ne remplacent jamais une évaluation psychométrique ni un bilan clinique.",
    },
  },
};

export const readingExercises: Record<KidsLang, ReadingExercise[]> = {
  es: [
    // 5-7 años
    {
      id: "es-57-aud-1",
      ageBand: "5-7",
      skill: "auditory",
      hasAudio: true,
      audioText: "El perro de Lucía se llama Nube. Cuando llueve, Nube se esconde debajo de la mesa de la cocina.",
      passage: "El perro de Lucía se llama Nube. Cuando llueve, Nube se esconde debajo de la mesa de la cocina.",
      question: "¿Dónde se esconde Nube cuando llueve?",
      options: ["Debajo de la cama", "Debajo de la mesa de la cocina", "En el jardín"],
      correctIndex: 1,
      feedbackCorrect: "¡Exacto! Escuchaste con atención el lugar: debajo de la mesa de la cocina.",
      feedbackTryAgain: "Escucha o lee otra vez la segunda frase para encontrar dónde se esconde Nube.",
      parentTip: "Trabaja la comprensión auditiva de detalles concretos. En casa, puedes leer frases cortas y pedir que te cuente qué pasó con sus propias palabras.",
    },
    {
      id: "es-57-voc-1",
      ageBand: "5-7",
      skill: "vocabulary",
      question: "El zapato va en el pie, igual que el guante va en…",
      options: ["La cabeza", "La mano", "La mochila"],
      correctIndex: 1,
      feedbackCorrect: "¡Muy bien! El zapato protege el pie y el guante protege la mano.",
      feedbackTryAgain: "Piensa: ¿en qué parte del cuerpo nos ponemos un guante cuando hace frío?",
      parentTip: "Estimula la asociación verbal y semántica por analogías cotidianas, una base clave para ampliar vocabulario.",
    },
    {
      id: "es-57-mem-1",
      ageBand: "5-7",
      skill: "memory",
      hasAudio: true,
      audioText: "Antes de salir de casa, Leo hace tres cosas en orden: primero se lava los dientes, luego se pone el abrigo y por último coge su mochila.",
      passage: "Antes de salir de casa, Leo hace tres cosas en orden: primero se lava los dientes, luego se pone el abrigo y por último coge su mochila.",
      question: "¿Qué hace Leo justo DESPUÉS de lavarse los dientes?",
      options: ["Coge su mochila", "Se pone el abrigo", "Desayuna leche"],
      correctIndex: 1,
      feedbackCorrect: "¡Genial! Recordaste el orden exacto: dientes → abrigo → mochila.",
      feedbackTryAgain: "Repasa los tres pasos en orden: primero dientes, segundo…, tercero mochila.",
      parentTip: "Entrena la memoria secuencial auditiva y temporal. Las rutinas diarias en 3 pasos son una forma natural de practicarla.",
    },
    {
      id: "es-57-gra-1",
      ageBand: "5-7",
      skill: "grammar",
      question: "Completa la frase para que suene bien: «Ayer Martina ______ un dibujo de un barco.»",
      options: ["pintará", "pintó", "pintando"],
      correctIndex: 1,
      feedbackCorrect: "¡Perfecto! Como empieza por «Ayer», usamos el pasado: «pintó».",
      feedbackTryAgain: "Fíjate en la primera palabra: «Ayer» habla de algo que ya ocurrió.",
      parentTip: "Refuerza la integración gramatical (tiempos verbales). Hablar de lo que hicimos ayer, hoy y mañana ayuda a interiorizarlo.",
    },
    {
      id: "es-57-inf-1",
      ageBand: "5-7",
      skill: "inference",
      passage: "Mateo miró por la ventana, vio charcos en la calle y cogió su paraguas amarillo antes de salir.",
      question: "¿Qué tiempo hacía fuera?",
      options: ["Estaba lloviendo", "Hacía mucho calor y sol", "Estaba nevando en la playa"],
      correctIndex: 0,
      feedbackCorrect: "¡Muy bien pensado! Aunque el texto no dice «llueve», los charcos y el paraguas nos dan la pista.",
      feedbackTryAgain: "Busca las pistas del texto: ¿por qué hay charcos y por qué coge un paraguas?",
      parentTip: "Introduce las inferencias sencillas: descubrir información que no está escrita literalmente usando pistas del contexto.",
    },
    // 8-10 años
    {
      id: "es-810-aud-1",
      ageBand: "8-10",
      skill: "auditory",
      hasAudio: true,
      audioText: "El museo de ciencias abre de martes a domingo. Los miércoles por la tarde la entrada es gratuita para estudiantes, pero el planetario cierra media hora antes que el resto de salas.",
      passage: "El museo de ciencias abre de martes a domingo. Los miércoles por la tarde la entrada es gratuita para estudiantes, pero el planetario cierra media hora antes que el resto de salas.",
      question: "¿Qué día de la semana permanece CERRADO el museo?",
      options: ["El lunes", "El miércoles", "El domingo"],
      correctIndex: 0,
      feedbackCorrect: "¡Excelente! Si abre de martes a domingo, el único día que cierra es el lunes.",
      feedbackTryAgain: "Vuelve a escuchar o leer la primera frase: «abre de martes a domingo».",
      parentTip: "Combina comprensión auditiva con deducción lógica a partir de un dato implícito.",
    },
    {
      id: "es-810-voc-1",
      ageBand: "8-10",
      skill: "vocabulary",
      passage: "Al ver que el sendero se volvía estrecho y resbaladizo, la guía pidió al grupo avanzar con cautela.",
      question: "En esta frase, ¿qué significa «con cautela»?",
      options: ["Corriendo muy rápido", "Con cuidado y atención", "Haciendo mucho ruido"],
      correctIndex: 1,
      feedbackCorrect: "¡Muy bien! El contexto del camino estrecho y resbaladizo ayuda a deducir que «cautela» significa cuidado.",
      feedbackTryAgain: "Piensa cómo caminarías si el suelo estuviera resbaladizo y el camino fuera estrecho.",
      parentTip: "Enseña a deducir vocabulario nuevo por contexto en lugar de detenerse o memorizar definiciones aisladas.",
    },
    {
      id: "es-810-com-1",
      ageBand: "8-10",
      skill: "comprehension",
      passage: "Las abejas melíferas se comunican mediante una «danza» dentro de la colmena. Según la dirección y la velocidad de sus movimientos, indican a sus compañeras dónde hay flores con néctar y a qué distancia se encuentran.",
      question: "¿Cuál es la idea principal de este texto?",
      options: [
        "Las abejas viven siempre cerca de los ríos.",
        "Las abejas usan una danza para avisar dónde hay alimento.",
        "Todas las flores tienen el mismo néctar.",
      ],
      correctIndex: 1,
      feedbackCorrect: "¡Exacto! Has identificado la idea central del párrafo sin distraerte con detalles secundarios.",
      feedbackTryAgain: "Pregúntate: si tuvieras que explicar este párrafo en una sola frase, ¿de qué trata?",
      parentTip: "Trabaja la síntesis de idea principal en textos informativos, fundamental en Primaria.",
    },
    {
      id: "es-810-seq-1",
      ageBand: "8-10",
      skill: "sequencing",
      passage: "Para preparar la exposición sobre volcanes, Sofía primero buscó información en la biblioteca. Después hizo una maqueta de cartón y, cuando ya estuvo seca, practicó su presentación delante de su hermano.",
      question: "¿Cuál es el orden correcto de lo que hizo Sofía?",
      options: [
        "Maqueta → Biblioteca → Practicar presentación",
        "Biblioteca → Maqueta → Practicar presentación",
        "Practicar presentación → Biblioteca → Maqueta",
      ],
      correctIndex: 1,
      feedbackCorrect: "¡Perfecto! Seguiste los conectores temporales («primero», «después», «cuando ya estuvo seca»).",
      feedbackTryAgain: "Fíjate en las palabras que ordenan el tiempo: «primero», «después» y «cuando ya estuvo seca».",
      parentTip: "Entrena la secuenciación narrativa y la atención a los conectores temporales.",
    },
    {
      id: "es-810-gra-1",
      ageBand: "8-10",
      skill: "grammar",
      question: "Elige el conector que da sentido correcto a la frase: «Queríamos jugar en el patio, ______ empezó a granizar.»",
      options: ["porque", "pero", "además"],
      correctIndex: 1,
      feedbackCorrect: "¡Muy bien! «Pero» expresa el contraste entre querer salir y el granizo que lo impide.",
      feedbackTryAgain: "Fíjate en que la segunda parte cambia o impide el plan de la primera parte.",
      parentTip: "Los conectores (pero, porque, aunque) son esenciales para comprender relaciones de causa y contraste al leer.",
    },
    // 11-13 años
    {
      id: "es-1113-inf-1",
      ageBand: "11-13",
      skill: "inference",
      passage: "Durante el ensayo general, nadie miraba el reloj. Cuando terminó la última escena, el director tardó unos segundos en hablar y finalmente sonrió mientras guardaba sus notas de correcciones.",
      question: "¿Qué podemos inferir sobre cómo salió el ensayo?",
      options: [
        "Salió muy bien y el director quedó satisfecho.",
        "Fue un desastre y tuvieron que cancelar la obra.",
        "Se suspendió a la mitad porque era tarde.",
      ],
      correctIndex: 0,
      feedbackCorrect: "¡Excelente lectura entre líneas! Que nadie mirara el reloj y que guardara sus notas sonriendo indica que salió muy bien.",
      feedbackTryAgain: "Observa las pistas de conducta: nadie miraba el reloj, el director sonrió y guardó las notas de correcciones.",
      parentTip: "Trabaja inferencias emocionales y pragmáticas a partir de acciones no explícitas en textos narrativos.",
    },
    {
      id: "es-1113-com-1",
      ageBand: "11-13",
      skill: "comprehension",
      passage: "Dormir menos horas de las necesarias no solo produce cansancio físico: también reduce la capacidad del cerebro para consolidar lo estudiado durante el día y dificulta mantener la atención sostenida en clase.",
      question: "Según el texto, ¿qué relación existe entre el sueño y el aprendizaje?",
      options: [
        "Dormir poco solo afecta al cansancio del cuerpo.",
        "Dormir lo suficiente ayuda a fijar lo aprendido y mantener la atención.",
        "Estudiar de noche mejora automáticamente la memoria.",
      ],
      correctIndex: 1,
      feedbackCorrect: "¡Correcto! Comprendiste bien la estructura «no solo…, también…» del texto expositivo.",
      feedbackTryAgain: "Relee con calma la segunda parte después de los dos puntos (:).",
      parentTip: "Refuerza la comprensión de textos académicos y relaciones causa-efecto, clave al pasar a Secundaria.",
    },
    {
      id: "es-1113-voc-1",
      ageBand: "11-13",
      skill: "vocabulary",
      passage: "Aunque al principio sus argumentos parecían contradictorios, al escuchar el ejemplo final quedó claro que eran complementarios.",
      question: "¿Qué significa que dos argumentos sean «complementarios»?",
      options: [
        "Que dicen exactamente lo contrario y no pueden ser ciertos a la vez.",
        "Que se suman y ayudan a entender mejor el conjunto.",
        "Que ninguno de los dos aporta información útil.",
      ],
      correctIndex: 1,
      feedbackCorrect: "¡Muy bien! El contraste con «contradictorios» confirma que «complementarios» significa que encajan y se enriquecen.",
      feedbackTryAgain: "Fíjate en la palabra «Aunque»: indica que «complementarios» es lo opuesto a «contradictorios».",
      parentTip: "Entrena el vocabulario académico abstracto apoyándose en relaciones de oposición dentro de la oración.",
    },
    {
      id: "es-1113-seq-1",
      ageBand: "11-13",
      skill: "sequencing",
      passage: "Antes de publicar los resultados de un experimento, los científicos revisan si los datos confirman su hipótesis inicial. Sin embargo, todo comienza mucho antes, formulando una pregunta clara tras observar un fenómeno.",
      question: "Aunque el texto los mencione en otro orden, ¿qué paso ocurre PRIMERO en la realidad?",
      options: [
        "Publicar los resultados del experimento.",
        "Observar un fenómeno y formular una pregunta.",
        "Comprobar si los datos confirman la hipótesis.",
      ],
      correctIndex: 1,
      feedbackCorrect: "¡Fantástico! No te dejaste engañar por el orden en que estaban escritas las frases y reconstruiste la secuencia real.",
      feedbackTryAgain: "Lee el final del párrafo: el texto retrocede en el tiempo con «todo comienza mucho antes…».",
      parentTip: "Diferenciar el orden del texto del orden cronológico real es una habilidad avanzada de comprensión lectora.",
    },
  ],
  en: [
    // Ages 5-7
    {
      id: "en-57-aud-1",
      ageBand: "5-7",
      skill: "auditory",
      hasAudio: true,
      audioText: "Lucy's dog is named Cloud. Whenever it rains, Cloud hides under the kitchen table.",
      passage: "Lucy's dog is named Cloud. Whenever it rains, Cloud hides under the kitchen table.",
      question: "Where does Cloud hide when it rains?",
      options: ["Under the bed", "Under the kitchen table", "In the garden"],
      correctIndex: 1,
      feedbackCorrect: "Spot on! You listened carefully for the exact place: under the kitchen table.",
      feedbackTryAgain: "Listen or read the second sentence again to find Cloud's hiding spot.",
      parentTip: "Practices auditory comprehension of concrete details. Try reading short sentences aloud and asking your child to retell them.",
    },
    {
      id: "en-57-voc-1",
      ageBand: "5-7",
      skill: "vocabulary",
      question: "A shoe goes on your foot, just like a glove goes on your…",
      options: ["Head", "Hand", "Backpack"],
      correctIndex: 1,
      feedbackCorrect: "Well done! A shoe keeps your foot warm and a glove keeps your hand warm.",
      feedbackTryAgain: "Think: which part of your body wears a glove when it's cold?",
      parentTip: "Builds verbal and semantic association through everyday analogies.",
    },
    {
      id: "en-57-mem-1",
      ageBand: "5-7",
      skill: "memory",
      hasAudio: true,
      audioText: "Before leaving home, Leo does three things in order: first he brushes his teeth, then he puts on his coat, and finally he grabs his backpack.",
      passage: "Before leaving home, Leo does three things in order: first he brushes his teeth, then he puts on his coat, and finally he grabs his backpack.",
      question: "What does Leo do right AFTER brushing his teeth?",
      options: ["Grabs his backpack", "Puts on his coat", "Drinks milk"],
      correctIndex: 1,
      feedbackCorrect: "Awesome! You remembered the exact order: teeth → coat → backpack.",
      feedbackTryAgain: "Check the three steps in order: first teeth, second…, third backpack.",
      parentTip: "Trains auditory sequential memory. Everyday 3-step routines are a playful way to practice.",
    },
    {
      id: "en-57-inf-1",
      ageBand: "5-7",
      skill: "inference",
      passage: "Ben looked out the window, saw puddles on the street, and picked up his yellow umbrella before heading out.",
      question: "What was the weather like outside?",
      options: ["It was raining", "It was hot and sunny", "It was snowing at the beach"],
      correctIndex: 0,
      feedbackCorrect: "Great thinking! Even without the word 'rain', the puddles and umbrella give us the clue.",
      feedbackTryAgain: "Look for the clues: why are there puddles and why does he take an umbrella?",
      parentTip: "Introduces simple inferences—discovering implied information from everyday clues.",
    },
    // Ages 8-10
    {
      id: "en-810-aud-1",
      ageBand: "8-10",
      skill: "auditory",
      hasAudio: true,
      audioText: "The science museum is open from Tuesday to Sunday. On Wednesday afternoons admission is free for students, and the planetarium closes thirty minutes earlier than the other halls.",
      passage: "The science museum is open from Tuesday to Sunday. On Wednesday afternoons admission is free for students, and the planetarium closes thirty minutes earlier than the other halls.",
      question: "Which day of the week is the museum CLOSED?",
      options: ["Monday", "Wednesday", "Sunday"],
      correctIndex: 0,
      feedbackCorrect: "Excellent! If it is open Tuesday through Sunday, Monday is the day it stays closed.",
      feedbackTryAgain: "Listen or read the first sentence again: 'open from Tuesday to Sunday'.",
      parentTip: "Combines auditory comprehension with simple logical deduction.",
    },
    {
      id: "en-810-voc-1",
      ageBand: "8-10",
      skill: "vocabulary",
      passage: "Seeing that the trail was narrow and slippery, the guide asked the group to move forward cautiously.",
      question: "In this sentence, what does 'cautiously' mean?",
      options: ["Running as fast as possible", "With care and attention", "Making loud noises"],
      correctIndex: 1,
      feedbackCorrect: "Well done! The narrow, slippery trail helps you figure out that 'cautiously' means carefully.",
      feedbackTryAgain: "Imagine walking on a slippery, narrow path—how would you move?",
      parentTip: "Helps children infer unfamiliar vocabulary from context instead of guessing randomly.",
    },
    {
      id: "en-810-com-1",
      ageBand: "8-10",
      skill: "comprehension",
      passage: "Honeybees communicate through a 'dance' inside the hive. The direction and speed of their movements tell other bees where nectar-rich flowers are and how far away they are.",
      question: "What is the main idea of this paragraph?",
      options: [
        "Bees always live next to rivers.",
        "Bees use a dance to share where food can be found.",
        "All flowers contain the same nectar.",
      ],
      correctIndex: 1,
      feedbackCorrect: "Spot on! You captured the main idea of the paragraph clearly.",
      feedbackTryAgain: "Ask yourself: if you summarized this paragraph in one sentence, what is it mostly about?",
      parentTip: "Practices identifying the main idea in short informational texts.",
    },
    {
      id: "en-810-gra-1",
      ageBand: "8-10",
      skill: "grammar",
      question: "Choose the connector that fits best: 'We wanted to play outside, ______ it started to hail.'",
      options: ["because", "but", "also"],
      correctIndex: 1,
      feedbackCorrect: "Great choice! 'But' shows the contrast between wanting to go out and the hail stopping you.",
      feedbackTryAgain: "Notice that the second part changes or interrupts the plan from the first part.",
      parentTip: "Connectors (but, because, although) help children understand cause and contrast while reading.",
    },
    // Ages 11-13
    {
      id: "en-1113-inf-1",
      ageBand: "11-13",
      skill: "inference",
      passage: "During the dress rehearsal, nobody glanced at the clock. When the final scene ended, the director paused for a moment, smiled, and tucked away her sheet of correction notes.",
      question: "What can we infer about how the rehearsal went?",
      options: [
        "It went very well and the director was pleased.",
        "It went poorly and the show was canceled.",
        "It stopped halfway because it got too late.",
      ],
      correctIndex: 0,
      feedbackCorrect: "Sharp reading between the lines! Nobody checking the clock and a smiling director putting away notes show it went smoothly.",
      feedbackTryAgain: "Look at the behavioral clues: nobody checked the clock, and the director smiled and put away her notes.",
      parentTip: "Develops pragmatic and emotional inference from subtle narrative clues.",
    },
    {
      id: "en-1113-seq-1",
      ageBand: "11-13",
      skill: "sequencing",
      passage: "Before publishing experimental results, scientists check whether the data support their initial hypothesis. Yet the whole process starts much earlier, by observing a phenomenon and asking a clear question.",
      question: "Even though the text mentions them in a different order, which step happens FIRST in reality?",
      options: [
        "Publishing the experimental results.",
        "Observing a phenomenon and asking a clear question.",
        "Checking whether the data support the hypothesis.",
      ],
      correctIndex: 1,
      feedbackCorrect: "Excellent! You separated the order of sentences from the actual chronological order.",
      feedbackTryAgain: "Look at the second sentence: 'the whole process starts much earlier…'.",
      parentTip: "Distinguishing text order from real-world chronology is a key middle-school reading skill.",
    },
  ],
  fr: [
    // 5-7 ans
    {
      id: "fr-57-aud-1",
      ageBand: "5-7",
      skill: "auditory",
      hasAudio: true,
      audioText: "Le chien de Lucie s'appelle Nuage. Quand il pleut, Nuage se cache sous la table de la cuisine.",
      passage: "Le chien de Lucie s'appelle Nuage. Quand il pleut, Nuage se cache sous la table de la cuisine.",
      question: "Où Nuage se cache-t-il quand il pleut ?",
      options: ["Sous le lit", "Sous la table de la cuisine", "Dans le jardin"],
      correctIndex: 1,
      feedbackCorrect: "Bravo ! Tu as bien écouté le détail : sous la table de la cuisine.",
      feedbackTryAgain: "Écoute ou relis la deuxième phrase pour trouver où Nuage se cache.",
      parentTip: "Exerce la compréhension auditive de détails précis. Lire de courtes phrases à voix haute aide beaucoup.",
    },
    {
      id: "fr-57-voc-1",
      ageBand: "5-7",
      skill: "vocabulary",
      question: "La chaussure va au pied, tout comme le gant va à…",
      options: ["La tête", "La main", "Le cartable"],
      correctIndex: 1,
      feedbackCorrect: "Très bien ! La chaussure protège le pied et le gant protège la main.",
      feedbackTryAgain: "Réfléchis : sur quelle partie du corps met-on un gant quand il fait froid ?",
      parentTip: "Stimule l'association verbale et sémantique à partir d'analogies du quotidien.",
    },
    {
      id: "fr-57-mem-1",
      ageBand: "5-7",
      skill: "memory",
      hasAudio: true,
      audioText: "Avant de partir, Léo fait trois choses dans l'ordre : d'abord il se brosse les dents, ensuite il met son manteau et enfin il prend son sac.",
      passage: "Avant de partir, Léo fait trois choses dans l'ordre : d'abord il se brosse les dents, ensuite il met son manteau et enfin il prend son sac.",
      question: "Que fait Léo juste APRÈS s'être brossé les dents ?",
      options: ["Il prend son sac", "Il met son manteau", "Il boit du lait"],
      correctIndex: 1,
      feedbackCorrect: "Super ! Tu as retenu l'ordre exact : dents → manteau → sac.",
      feedbackTryAgain: "Revois les trois étapes : d'abord les dents, ensuite…, enfin le sac.",
      parentTip: "Entraîne la mémoire séquentielle auditive et temporelle grâce aux routines en 3 étapes.",
    },
    // 8-10 ans
    {
      id: "fr-810-voc-1",
      ageBand: "8-10",
      skill: "vocabulary",
      passage: "Voyant que le sentier devenait étroit et glissant, la guide a demandé au groupe d'avancer avec prudence.",
      question: "Dans cette phrase, que signifie « avec prudence » ?",
      options: ["En courant très vite", "Avec soin et attention", "En faisant beaucoup de bruit"],
      correctIndex: 1,
      feedbackCorrect: "Bravo ! Le contexte du chemin glissant permet de comprendre que « prudence » veut dire attention.",
      feedbackTryAgain: "Imagine comment tu marcherais sur un sentier étroit et glissant.",
      parentTip: "Aide l'enfant à déduire le sens d'un mot nouveau grâce au contexte de la phrase.",
    },
    {
      id: "fr-810-com-1",
      ageBand: "8-10",
      skill: "comprehension",
      passage: "Les abeilles communiquent grâce à une « danse » dans la ruche. Selon la direction et la vitesse de leurs mouvements, elles indiquent aux autres où trouver des fleurs riches en nectar.",
      question: "Quelle est l'idée principale de ce texte ?",
      options: [
        "Les abeilles vivent toujours près des rivières.",
        "Les abeilles utilisent une danse pour indiquer où se trouve la nourriture.",
        "Toutes les fleurs ont le même nectar.",
      ],
      correctIndex: 1,
      feedbackCorrect: "Exactement ! Tu as repéré l'idée essentielle du paragraphe.",
      feedbackTryAgain: "Demande-toi : si tu devais résumer ce texte en une seule phrase, de quoi parle-t-il ?",
      parentTip: "Renforce la capacité à dégager l'idée principale d'un court texte informatif.",
    },
    // 11-13 ans
    {
      id: "fr-1113-inf-1",
      ageBand: "11-13",
      skill: "inference",
      passage: "Pendant la répétition générale, personne ne regardait l'horloge. À la fin de la dernière scène, la metteuse en scène a souri et a rangé sa feuille de corrections.",
      question: "Que peut-on déduire du déroulement de la répétition ?",
      options: [
        "Elle s'est très bien passée et la metteuse en scène était satisfaite.",
        "Elle a été annulée à cause d'un problème.",
        "Elle s'est arrêtée trop tôt.",
      ],
      correctIndex: 0,
      feedbackCorrect: "Excellente lecture entre les lignes ! Le sourire et les notes rangées montrent que tout s'est bien passé.",
      feedbackTryAgain: "Observe les indices : personne ne regarde l'heure, elle sourit et range ses corrections.",
      parentTip: "Développe les inférences pragmatiques et émotionnelles dans un texte narratif.",
    },
    {
      id: "fr-1113-seq-1",
      ageBand: "11-13",
      skill: "sequencing",
      passage: "Avant de publier les résultats d'une expérience, les scientifiques vérifient si les données confirment leur hypothèse. Pourtant, tout commence bien plus tôt, en observant un phénomène pour formuler une question claire.",
      question: "Même si le texte les cite dans un autre ordre, quelle étape vient EN PREMIER dans la réalité ?",
      options: [
        "Publier les résultats de l'expérience.",
        "Observer un phénomène et formuler une question.",
        "Vérifier si les données confirment l'hypothèse.",
      ],
      correctIndex: 1,
      feedbackCorrect: "Bravo ! Tu as distingué l'ordre d'écriture de l'ordre chronologique réel.",
      feedbackTryAgain: "Relis la fin du paragraphe : « tout commence bien plus tôt… ».",
      parentTip: "Reconstruire la chronologie réelle d'un texte est une compétence clé au collège.",
    },
  ],
};
