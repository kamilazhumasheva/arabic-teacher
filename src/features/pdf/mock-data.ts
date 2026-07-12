export interface PdfDocument {
  id: string;
  title: string;
  description: string;
  category: 'writing' | 'vocabulary' | 'grammar';
  pages: number;
  sizeKb: number;
}

export const categoryLabels: Record<PdfDocument['category'], string> = {
  writing: 'Прописи',
  vocabulary: 'Словарь',
  grammar: 'Грамматика',
};

export const mockPdfDocuments: PdfDocument[] = [
  {
    id: 'd1',
    title: 'Прописи: буквы ا ب ت ث',
    description: 'Тренировка написания первых четырёх букв алфавита с направлением штрихов.',
    category: 'writing',
    pages: 6,
    sizeKb: 820,
  },
  {
    id: 'd2',
    title: 'Прописи: соединение букв в слове',
    description: 'Как одна и та же буква меняет форму в начале, середине и конце слова.',
    category: 'writing',
    pages: 8,
    sizeKb: 1100,
  },
  {
    id: 'd3',
    title: '100 базовых слов для начинающих',
    description: 'Карточки слов уровня «новичок» с транслитерацией — для печати и повторения офлайн.',
    category: 'vocabulary',
    pages: 12,
    sizeKb: 1450,
  },
  {
    id: 'd4',
    title: 'Таблица спряжения глаголов настоящего времени',
    description: 'Справочная таблица окончаний по лицам и числам.',
    category: 'grammar',
    pages: 2,
    sizeKb: 340,
  },
  {
    id: 'd5',
    title: 'Карточки: дни недели и месяцы',
    description: 'Компактный набор карточек для печати и разрезания.',
    category: 'vocabulary',
    pages: 4,
    sizeKb: 610,
  },
];
