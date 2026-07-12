export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export const INITIAL_ASSISTANT_MESSAGE: ChatMessage = {
  id: 'greeting',
  role: 'assistant',
  text: 'Здравствуйте! Я ваш ИИ-преподаватель арабского. Спросите что угодно — новое слово, правило грамматики или просто попрактикуйте фразу.',
};
