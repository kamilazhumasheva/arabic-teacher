export interface QuranVerse {
  number: number;
  arabic: string;
  transliteration: string;
  // Смысловой пересказ для учебных целей, а не официальный перевод —
  // см. пояснение на странице.
  meaning: string;
}

export interface Surah {
  id: string;
  number: number;
  nameArabic: string;
  nameTransliteration: string;
  nameRu: string;
  verseCount: number;
  revelation: 'meccan' | 'medinan';
  verses?: QuranVerse[];
}

export const revelationLabels: Record<Surah['revelation'], string> = {
  meccan: 'Мекканская',
  medinan: 'Мединская',
};

export const mockSurahs: Surah[] = [
  {
    id: 's1',
    number: 1,
    nameArabic: 'الفاتحة',
    nameTransliteration: 'Al-Fātiḥa',
    nameRu: 'Открывающая',
    verseCount: 7,
    revelation: 'meccan',
    verses: [
      {
        number: 1,
        arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
        transliteration: 'bismillāhi r-raḥmāni r-raḥīm',
        meaning: 'С именем Бога, милостивого ко всем и особенно милостивого к верующим.',
      },
      {
        number: 2,
        arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
        transliteration: 'al-ḥamdu lillāhi rabbi l-ʿālamīn',
        meaning: 'Хвала принадлежит Богу, Господу всех миров.',
      },
      {
        number: 3,
        arabic: 'الرَّحْمَٰنِ الرَّحِيمِ',
        transliteration: 'ar-raḥmāni r-raḥīm',
        meaning: 'Милостивому ко всем и особенно милостивому к верующим.',
      },
    ],
  },
  {
    id: 's2',
    number: 112,
    nameArabic: 'الإخلاص',
    nameTransliteration: 'Al-Ikhlāṣ',
    nameRu: 'Очищение веры',
    verseCount: 4,
    revelation: 'meccan',
    verses: [
      {
        number: 1,
        arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
        transliteration: 'qul huwa llāhu aḥad',
        meaning: 'Скажи: Он — Бог, единственный.',
      },
      {
        number: 2,
        arabic: 'اللَّهُ الصَّمَدُ',
        transliteration: 'allāhu ṣ-ṣamad',
        meaning: 'Бог, ни в чём не нуждающийся, к которому обращаются все.',
      },
    ],
  },
  {
    id: 's3',
    number: 113,
    nameArabic: 'الفلق',
    nameTransliteration: 'Al-Falaq',
    nameRu: 'Рассвет',
    verseCount: 5,
    revelation: 'meccan',
  },
  {
    id: 's4',
    number: 114,
    nameArabic: 'الناس',
    nameTransliteration: 'An-Nās',
    nameRu: 'Люди',
    verseCount: 6,
    revelation: 'meccan',
  },
];
