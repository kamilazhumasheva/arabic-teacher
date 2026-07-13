import type { CourseLevel } from '@prisma/client';

import * as grammarRepository from '@/server/repositories/grammar.repository';
import { grammarExamplesSchema, type GrammarExample } from '@/features/grammar/schemas';

export interface GrammarTopicView {
  id: string;
  title: string;
  level: CourseLevel;
  explanation: string;
  examples: GrammarExample[];
}

export async function getGrammarTopics(): Promise<GrammarTopicView[]> {
  const topics = await grammarRepository.listTopics();

  return topics.map((topic) => {
    const parsed = grammarExamplesSchema.safeParse(topic.examples);
    if (!parsed.success) {
      console.error(`GrammarTopic ${topic.id}: examples failed validation`, parsed.error);
    }

    return {
      id: topic.id,
      title: topic.title,
      level: topic.level,
      explanation: topic.explanation,
      examples: (parsed.success ? parsed.data : null) ?? [],
    };
  });
}
