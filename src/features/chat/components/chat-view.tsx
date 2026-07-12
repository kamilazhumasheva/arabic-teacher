'use client';

import { Send, Sparkles } from 'lucide-react';
import { useRef, useState } from 'react';

import { mockConversation, type ChatMessage } from '../mock-data';
import { cn } from '@/shared/lib/utils';

const DEMO_REPLIES = [
  'Хорошая попытка! (В демо-режиме ИИ пока отвечает заготовленными фразами — живые ответы появятся в одной из следующих фаз.)',
  'Записал. Когда подключим модель, здесь будет разбор ваших ошибок и подсказки по грамматике.',
];

function Bubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[80%] rounded-2xl px-3.5 py-2.5 text-sm',
          isUser
            ? 'rounded-br-sm bg-brand-600 text-white'
            : 'rounded-bl-sm bg-slate-100 text-slate-800',
        )}
      >
        <p className="leading-relaxed">{message.text}</p>
        {message.arabic ? (
          <p dir="rtl" lang="ar" className="font-arabic mt-1.5 text-xl">
            {message.arabic}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export function ChatView() {
  const [messages, setMessages] = useState<ChatMessage[]>(mockConversation);
  const [input, setInput] = useState('');
  const replyIndexRef = useRef(0);

  function handleSend() {
    const text = input.trim();
    if (!text) return;

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text,
    };
    setInput('');
    setMessages((prev) => [...prev, userMessage]);

    // Демо-ответ — заглушка до подключения реальной модели (Фаза 6+).
    window.setTimeout(() => {
      const reply = DEMO_REPLIES[replyIndexRef.current % DEMO_REPLIES.length];
      replyIndexRef.current += 1;
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: reply ?? '' },
      ]);
    }, 500);
  }

  return (
    <div className="flex h-[calc(100vh-9.5rem)] flex-col">
      <div className="mb-3 flex items-center gap-2 rounded-xl bg-brand-50 px-3 py-2 text-xs text-brand-700">
        <Sparkles className="h-3.5 w-3.5 flex-shrink-0" />
        Демо-режим — ответы заготовлены, живой ИИ-тьютор подключается позже.
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto pb-3">
        {messages.map((message) => (
          <Bubble key={message.id} message={message} />
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="flex items-center gap-2 border-t border-slate-100 pt-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Напишите сообщение…"
          className="h-10 flex-1 rounded-full border border-slate-200 bg-white px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        />
        <button
          type="submit"
          aria-label="Отправить"
          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-brand-600 text-white disabled:opacity-40"
          disabled={!input.trim()}
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
