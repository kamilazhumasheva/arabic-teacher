/**
 * Заполняет базу минимальным демонстрационным контентом.
 * Запуск: npm run db:seed
 */
import { PrismaClient, CourseLevel, LessonType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const course = await prisma.course.upsert({
    where: { slug: 'arabic-beginner' },
    update: {},
    create: {
      slug: 'arabic-beginner',
      title: 'Арабский с нуля',
      description: 'Алфавит, первые слова и базовая грамматика.',
      level: CourseLevel.BEGINNER,
      orderIndex: 0,
      modules: {
        create: [
          {
            slug: 'alphabet',
            title: 'Алфавит и произношение',
            orderIndex: 0,
            lessons: {
              create: [
                {
                  slug: 'letters-1',
                  title: 'Буквы 1: ا ب ت ث',
                  type: LessonType.WRITING,
                  orderIndex: 0,
                },
              ],
            },
          },
        ],
      },
    },
  });

  console.log(`Seed complete. Course id: ${course.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
