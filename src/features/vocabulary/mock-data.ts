export interface MockWord {
  id: string;
  arabic: string;
  transliteration: string;
  translationRu: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  learned: boolean;
}

export const mockWords: MockWord[] = [
  { id: '1', arabic: 'بيت', transliteration: 'bayt', translationRu: 'дом', level: 'beginner', learned: true },
  { id: '2', arabic: 'كتاب', transliteration: 'kitāb', translationRu: 'книга', level: 'beginner', learned: true },
  { id: '3', arabic: 'مدرسة', transliteration: 'madrasa', translationRu: 'школа', level: 'beginner', learned: false },
  { id: '4', arabic: 'صديق', transliteration: 'ṣadīq', translationRu: 'друг', level: 'beginner', learned: true },
  { id: '5', arabic: 'طعام', transliteration: 'ṭaʿām', translationRu: 'еда', level: 'beginner', learned: false },
  { id: '6', arabic: 'يعمل', transliteration: 'yaʿmal', translationRu: 'работает', level: 'intermediate', learned: false },
  { id: '7', arabic: 'مستقبل', transliteration: 'mustaqbal', translationRu: 'будущее', level: 'intermediate', learned: false },
  { id: '8', arabic: 'رغم ذلك', transliteration: 'raghma dhālika', translationRu: 'несмотря на это', level: 'advanced', learned: false },
  { id: '9', arabic: 'سيارة', transliteration: 'sayyāra', translationRu: 'машина', level: 'beginner', learned: true },
  { id: '10', arabic: 'جميل', transliteration: 'jamīl', translationRu: 'красивый', level: 'beginner', learned: false },
];

export const levelLabels: Record<MockWord['level'], string> = {
  beginner: 'Новичок',
  intermediate: 'Средний',
  advanced: 'Продвинутый',
};
