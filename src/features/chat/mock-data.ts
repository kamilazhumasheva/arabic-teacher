export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  arabic?: string;
}

export const mockConversation: ChatMessage[] = [
  {
    id: 'm1',
    role: 'assistant',
    text: 'Здравствуйте! Я помогу попрактиковать арабский. Хотите начать с простого диалога о знакомстве?',
  },
  { id: 'm2', role: 'user', text: 'Да, давайте. Как спросить "как дела?"' },
  {
    id: 'm3',
    role: 'assistant',
    text: 'Можно сказать так:',
    arabic: 'كيف حالك؟',
  },
  {
    id: 'm4',
    role: 'assistant',
    text: 'Читается «kayfa ḥāluk» — если обращаетесь к мужчине, или «kayfa ḥāluki» — к женщине.',
  },
  { id: 'm5', role: 'user', text: 'Понятно! А как ответить "хорошо, спасибо"?' },
  {
    id: 'm6',
    role: 'assistant',
    text: 'Отлично, спасибо:',
    arabic: 'بخير، شكرا',
  },
];
