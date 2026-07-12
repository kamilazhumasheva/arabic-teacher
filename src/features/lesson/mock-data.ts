export type LessonExercise =
  | {
      id: string;
      type: 'choice';
      prompt: string;
      arabic?: string;
      options: string[];
      correctIndex: number;
    }
  | {
      id: string;
      type: 'listen';
      prompt: string;
      arabic: string;
      transliteration: string;
      options: string[];
      correctIndex: number;
    };

export const mockLesson = {
  title: 'Приветствия и знакомство',
  moduleTitle: 'Модуль 2 · Повседневное общение',
};

export const mockLessonExercises: LessonExercise[] = [
  {
    id: 'ex-1',
    type: 'choice',
    prompt: 'Как переводится это слово?',
    arabic: 'مرحبا',
    options: ['Привет', 'Пока', 'Спасибо', 'Извините'],
    correctIndex: 0,
  },
  {
    id: 'ex-2',
    type: 'choice',
    prompt: 'Выберите перевод слова «спасибо»',
    options: ['شكرا', 'من فضلك', 'آسف', 'مع السلامة'],
    correctIndex: 0,
  },
  {
    id: 'ex-3',
    type: 'listen',
    prompt: 'Прослушайте и выберите верный перевод',
    arabic: 'اسمي كاميلا',
    transliteration: 'ismī Kāmīlā',
    options: ['Меня зовут Камила', 'Я из России', 'Как тебя зовут?', 'Приятно познакомиться'],
    correctIndex: 0,
  },
  {
    id: 'ex-4',
    type: 'choice',
    prompt: 'Как переводится это слово?',
    arabic: 'مع السلامة',
    options: ['До свидания', 'Доброе утро', 'Добрый вечер', 'Спокойной ночи'],
    correctIndex: 0,
  },
];
