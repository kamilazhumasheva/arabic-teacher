export interface ReadingSentence {
  arabic: string;
  translationRu: string;
}

export interface ReadingPassage {
  id: string;
  title: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  minutes: number;
  sentences: ReadingSentence[];
}

export const levelLabels: Record<ReadingPassage['level'], string> = {
  beginner: 'Новичок',
  intermediate: 'Средний',
  advanced: 'Продвинутый',
};

export const mockPassages: ReadingPassage[] = [
  {
    id: 'p1',
    title: 'يوم في المدرسة — День в школе',
    level: 'beginner',
    minutes: 3,
    sentences: [
      { arabic: 'اسمي كاميلا. أنا طالبة.', translationRu: 'Меня зовут Камила. Я студентка.' },
      { arabic: 'أذهب إلى المدرسة كل يوم.', translationRu: 'Я хожу в школу каждый день.' },
      { arabic: 'المدرسة كبيرة وجميلة.', translationRu: 'Школа большая и красивая.' },
      { arabic: 'أحب اللغة العربية كثيرا.', translationRu: 'Я очень люблю арабский язык.' },
    ],
  },
  {
    id: 'p2',
    title: 'في المقهى — В кафе',
    level: 'beginner',
    minutes: 2,
    sentences: [
      { arabic: 'أريد كوبا من الشاي، من فضلك.', translationRu: 'Я хочу чашку чая, пожалуйста.' },
      { arabic: 'هل عندكم قهوة أيضا؟', translationRu: 'У вас есть и кофе?' },
      { arabic: 'نعم، بالتأكيد.', translationRu: 'Да, конечно.' },
    ],
  },
  {
    id: 'p3',
    title: 'رحلة إلى القاهرة — Поездка в Каир',
    level: 'intermediate',
    minutes: 5,
    sentences: [
      { arabic: 'سافرت العائلة إلى القاهرة في الصيف الماضي.', translationRu: 'Семья ездила в Каир прошлым летом.' },
      { arabic: 'زاروا الأهرامات ومتحف الآثار المصرية.', translationRu: 'Они посетили пирамиды и Египетский музей.' },
      { arabic: 'كانت الرحلة ممتعة رغم الحر الشديد.', translationRu: 'Поездка была интересной, несмотря на сильную жару.' },
    ],
  },
];
