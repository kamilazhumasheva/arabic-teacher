export interface VoicePhrase {
  id: string;
  arabic: string;
  transliteration: string;
  translationRu: string;
}

export const mockVoicePhrases: VoicePhrase[] = [
  { id: 'v1', arabic: 'مرحبا', transliteration: 'marḥaban', translationRu: 'привет' },
  { id: 'v2', arabic: 'كيف حالك؟', transliteration: 'kayfa ḥāluk', translationRu: 'как дела?' },
  { id: 'v3', arabic: 'شكرا جزيلا', transliteration: 'shukran jazīlan', translationRu: 'большое спасибо' },
  { id: 'v4', arabic: 'أين المحطة؟', transliteration: 'ayna al-maḥaṭṭa', translationRu: 'где станция?' },
];

export interface VoiceAttempt {
  id: string;
  phraseArabic: string;
  score: number;
  timestamp: string;
}

export const mockVoiceHistory: VoiceAttempt[] = [
  { id: 'a1', phraseArabic: 'مرحبا', score: 91, timestamp: 'сегодня, 09:14' },
  { id: 'a2', phraseArabic: 'شكرا', score: 76, timestamp: 'вчера, 20:02' },
  { id: 'a3', phraseArabic: 'مع السلامة', score: 84, timestamp: 'вчера, 19:58' },
];
