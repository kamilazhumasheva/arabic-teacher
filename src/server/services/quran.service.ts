import type { Revelation } from '@prisma/client';

import * as quranRepository from '@/server/repositories/quran.repository';
import { quranVersesSchema, type QuranVerse } from '@/features/quran/schemas';

export interface SurahView {
  id: string;
  number: number;
  nameArabic: string;
  nameTransliteration: string;
  nameRu: string;
  verseCount: number;
  revelation: Revelation;
  verses: QuranVerse[] | null;
}

export async function getSurahs(): Promise<SurahView[]> {
  const surahs = await quranRepository.listSurahs();

  return surahs.map((surah) => {
    const parsed = quranVersesSchema.safeParse(surah.verses);
    if (!parsed.success) {
      // Карточка суры всё равно полезна по метаданным — не выбрасываем
      // её целиком, только текст аятов.
      console.error(`Surah ${surah.id}: verses failed validation`, parsed.error);
    }

    return {
      id: surah.id,
      number: surah.number,
      nameArabic: surah.nameArabic,
      nameTransliteration: surah.nameTransliteration,
      nameRu: surah.nameRu,
      verseCount: surah.verseCount,
      revelation: surah.revelation,
      verses: parsed.success ? parsed.data : null,
    };
  });
}
