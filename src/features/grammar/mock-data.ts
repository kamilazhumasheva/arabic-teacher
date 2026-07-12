export interface GrammarExample {
  arabic: string;
  transliteration: string;
  translationRu: string;
}

export interface GrammarTopic {
  id: string;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  explanation: string;
  examples: GrammarExample[];
}

export const levelLabels: Record<GrammarTopic['level'], string> = {
  beginner: 'Новичок',
  intermediate: 'Средний',
  advanced: 'Продвинутый',
};

export const mockGrammarTopics: GrammarTopic[] = [
  {
    id: 'g1',
    title: 'Определённый артикль «الـ»',
    level: 'beginner',
    explanation:
      'Приставка «الـ» перед существительным делает его определённым — аналог артикля «the» в английском. Пишется слитно со словом.',
    examples: [
      { arabic: 'كتاب', transliteration: 'kitāb', translationRu: 'книга (какая-то)' },
      { arabic: 'الكتاب', transliteration: 'al-kitāb', translationRu: 'книга (та самая)' },
    ],
  },
  {
    id: 'g2',
    title: 'Род существительных',
    level: 'beginner',
    explanation:
      'Большинство существительных женского рода оканчиваются на «ة» (та марбута). Мужской род — базовая форма без окончания.',
    examples: [
      { arabic: 'معلم', transliteration: 'muʿallim', translationRu: 'учитель' },
      { arabic: 'معلمة', transliteration: 'muʿallima', translationRu: 'учительница' },
    ],
  },
  {
    id: 'g3',
    title: 'Настоящее время глагола',
    level: 'intermediate',
    explanation:
      'Настоящее время образуется приставками и иногда окончаниями в зависимости от лица. Например, приставка «ي» — для 3-го лица мужского рода единственного числа.',
    examples: [
      { arabic: 'يكتب', transliteration: 'yaktub', translationRu: 'он пишет' },
      { arabic: 'تكتب', transliteration: 'taktub', translationRu: 'она пишет / ты (м.р.) пишешь' },
    ],
  },
  {
    id: 'g4',
    title: 'Именное предложение (جملة اسمية)',
    level: 'intermediate',
    explanation:
      'Предложение без глагола-связки «быть»: подлежащее сразу следует за сказуемым. В арабском языке настоящее время «быть» не выражается отдельным словом.',
    examples: [
      { arabic: 'البيت كبير', transliteration: 'al-bayt kabīr', translationRu: 'Дом (есть) большой' },
    ],
  },
];
