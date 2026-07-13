import { z } from 'zod';

// Клиент отправляет только новое сообщение — история хранится в БД и
// подставляется на сервере (см. src/server/services/ai-tutor.service.ts),
// а не пересылается целиком с каждым запросом.
export const chatRequestSchema = z.object({
  content: z.string().min(1).max(2000),
});

export type ChatRequest = z.infer<typeof chatRequestSchema>;
