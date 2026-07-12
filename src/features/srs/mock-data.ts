export interface ReviewCard {
  id: string;
  arabic: string;
  transliteration: string;
  translationRu: string;
}

export const mockReviewQueue: ReviewCard[] = [
  { id: '1', arabic: 'شكرا', transliteration: 'shukran', translationRu: 'спасибо' },
  { id: '2', arabic: 'من فضلك', transliteration: 'min faḍlik', translationRu: 'пожалуйста' },
  { id: '3', arabic: 'ماء', transliteration: 'māʾ', translationRu: 'вода' },
  { id: '4', arabic: 'اليوم', transliteration: 'al-yawm', translationRu: 'сегодня' },
  { id: '5', arabic: 'غدا', transliteration: 'ghadan', translationRu: 'завтра' },
  { id: '6', arabic: 'أحب', transliteration: 'uḥibb', translationRu: 'я люблю' },
];
