import * as writingRepository from '@/server/repositories/writing.repository';
import {
  strokeSequenceSchema,
  type StrokeSequence,
} from '@/features/writing-practice/schemas';

export interface WritingExerciseView {
  id: string;
  letter: string;
  strokeSequence: StrokeSequence;
}

export async function getWritingExercises(): Promise<WritingExerciseView[]> {
  const exercises = await writingRepository.listExercises();

  const views: WritingExerciseView[] = [];
  for (const exercise of exercises) {
    const parsed = strokeSequenceSchema.safeParse(exercise.strokeSequence);
    if (!parsed.success) {
      console.error(
        `WritingExercise ${exercise.id}: strokeSequence failed validation`,
        parsed.error,
      );
      continue;
    }

    views.push({ id: exercise.id, letter: exercise.letter, strokeSequence: parsed.data });
  }

  return views;
}
