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

  // Отдельный upsert по (courseId, slug), а не вложенный create в course
  // upsert выше — вложенный create срабатывает только при первом создании
  // курса и не добавит модуль/урок повторным запуском сида к уже
  // существующему курсу.
  const everydayModule = await prisma.module.upsert({
    where: { courseId_slug: { courseId: course.id, slug: 'everyday-communication' } },
    update: {},
    create: {
      courseId: course.id,
      slug: 'everyday-communication',
      title: 'Повседневное общение',
      orderIndex: 1,
    },
  });

  await prisma.lesson.upsert({
    where: { moduleId_slug: { moduleId: everydayModule.id, slug: 'greetings' } },
    update: {},
    create: {
      moduleId: everydayModule.id,
      slug: 'greetings',
      title: 'Приветствия и знакомство',
      type: LessonType.VOCABULARY,
      orderIndex: 0,
      exercises: [
        {
          id: 'ex-1',
          type: 'choice',
          prompt: 'Как переводится это слово?',
          arabic: 'مرحبا',
          options: ['Привет', 'Пока', 'Спасибо', 'Извините'],
          correctIndex: 0,
        },
        {
          id: 'ex-2',
          type: 'choice',
          prompt: 'Выберите перевод слова «спасибо»',
          options: ['شكرا', 'من فضلك', 'آسف', 'مع السلامة'],
          correctIndex: 0,
        },
        {
          id: 'ex-3',
          type: 'listen',
          prompt: 'Прослушайте и выберите верный перевод',
          arabic: 'اسمي كاميلا',
          transliteration: 'ismī Kāmīlā',
          options: [
            'Меня зовут Камила',
            'Я из России',
            'Как тебя зовут?',
            'Приятно познакомиться',
          ],
          correctIndex: 0,
        },
        {
          id: 'ex-4',
          type: 'choice',
          prompt: 'Как переводится это слово?',
          arabic: 'مع السلامة',
          options: ['До свидания', 'Доброе утро', 'Добрый вечер', 'Спокойной ночи'],
          correctIndex: 0,
        },
      ],
    },
  });

  const words: {
    arabic: string;
    transliteration: string;
    translationRu: string;
    level: CourseLevel;
  }[] = [
    {
      arabic: 'بيت',
      transliteration: 'bayt',
      translationRu: 'дом',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'كتاب',
      transliteration: 'kitāb',
      translationRu: 'книга',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'مدرسة',
      transliteration: 'madrasa',
      translationRu: 'школа',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'صديق',
      transliteration: 'ṣadīq',
      translationRu: 'друг',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'طعام',
      transliteration: 'ṭaʿām',
      translationRu: 'еда',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'ماء',
      transliteration: 'māʾ',
      translationRu: 'вода',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'شكرا',
      transliteration: 'shukran',
      translationRu: 'спасибо',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'من فضلك',
      transliteration: 'min faḍlik',
      translationRu: 'пожалуйста',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'اليوم',
      transliteration: 'al-yawm',
      translationRu: 'сегодня',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'غدا',
      transliteration: 'ghadan',
      translationRu: 'завтра',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'سيارة',
      transliteration: 'sayyāra',
      translationRu: 'машина',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'جميل',
      transliteration: 'jamīl',
      translationRu: 'красивый',
      level: CourseLevel.BEGINNER,
    },
    {
      arabic: 'أحب',
      transliteration: 'uḥibb',
      translationRu: 'я люблю',
      level: CourseLevel.INTERMEDIATE,
    },
    {
      arabic: 'يعمل',
      transliteration: 'yaʿmal',
      translationRu: 'работает',
      level: CourseLevel.INTERMEDIATE,
    },
    {
      arabic: 'مستقبل',
      transliteration: 'mustaqbal',
      translationRu: 'будущее',
      level: CourseLevel.INTERMEDIATE,
    },
    {
      arabic: 'رغم ذلك',
      transliteration: 'raghma dhālika',
      translationRu: 'несмотря на это',
      level: CourseLevel.ADVANCED,
    },
  ];

  let createdWords = 0;
  for (const word of words) {
    const existing = await prisma.vocabularyWord.findFirst({
      where: { arabic: word.arabic },
    });
    if (!existing) {
      await prisma.vocabularyWord.create({ data: word });
      createdWords += 1;
    }
  }

  const grammarTopics: {
    slug: string;
    title: string;
    explanation: string;
    level: CourseLevel;
    examples: { arabic: string; transliteration: string; translationRu: string }[];
  }[] = [
    {
      slug: 'definite-article',
      title: 'Определённый артикль «الـ»',
      level: CourseLevel.BEGINNER,
      explanation:
        'Приставка «الـ» перед существительным делает его определённым — аналог артикля «the» в английском. Пишется слитно со словом.',
      examples: [
        { arabic: 'كتاب', transliteration: 'kitāb', translationRu: 'книга (какая-то)' },
        {
          arabic: 'الكتاب',
          transliteration: 'al-kitāb',
          translationRu: 'книга (та самая)',
        },
      ],
    },
    {
      slug: 'noun-gender',
      title: 'Род существительных',
      level: CourseLevel.BEGINNER,
      explanation:
        'Большинство существительных женского рода оканчиваются на «ة» (та марбута). Мужской род — базовая форма без окончания.',
      examples: [
        { arabic: 'معلم', transliteration: 'muʿallim', translationRu: 'учитель' },
        { arabic: 'معلمة', transliteration: 'muʿallima', translationRu: 'учительница' },
      ],
    },
    {
      slug: 'present-tense-verb',
      title: 'Настоящее время глагола',
      level: CourseLevel.INTERMEDIATE,
      explanation:
        'Настоящее время образуется приставками и иногда окончаниями в зависимости от лица. Например, приставка «ي» — для 3-го лица мужского рода единственного числа.',
      examples: [
        { arabic: 'يكتب', transliteration: 'yaktub', translationRu: 'он пишет' },
        {
          arabic: 'تكتب',
          transliteration: 'taktub',
          translationRu: 'она пишет / ты (м.р.) пишешь',
        },
      ],
    },
    {
      slug: 'nominal-sentence',
      title: 'Именное предложение (جملة اسمية)',
      level: CourseLevel.INTERMEDIATE,
      explanation:
        'Предложение без глагола-связки «быть»: подлежащее сразу следует за сказуемым. В арабском языке настоящее время «быть» не выражается отдельным словом.',
      examples: [
        {
          arabic: 'البيت كبير',
          transliteration: 'al-bayt kabīr',
          translationRu: 'Дом (есть) большой',
        },
      ],
    },
  ];

  for (const topic of grammarTopics) {
    await prisma.grammarTopic.upsert({
      where: { slug: topic.slug },
      update: {},
      create: topic,
    });
  }

  const readingPassages: {
    slug: string;
    title: string;
    level: CourseLevel;
    estimatedMinutes: number;
    sentences: { arabic: string; translationRu: string }[];
  }[] = [
    {
      slug: 'school-day',
      title: 'يوم في المدرسة — День в школе',
      level: CourseLevel.BEGINNER,
      estimatedMinutes: 3,
      sentences: [
        {
          arabic: 'اسمي كاميلا. أنا طالبة.',
          translationRu: 'Меня зовут Камила. Я студентка.',
        },
        {
          arabic: 'أذهب إلى المدرسة كل يوم.',
          translationRu: 'Я хожу в школу каждый день.',
        },
        { arabic: 'المدرسة كبيرة وجميلة.', translationRu: 'Школа большая и красивая.' },
        {
          arabic: 'أحب اللغة العربية كثيرا.',
          translationRu: 'Я очень люблю арабский язык.',
        },
      ],
    },
    {
      slug: 'at-the-cafe',
      title: 'في المقهى — В кафе',
      level: CourseLevel.BEGINNER,
      estimatedMinutes: 2,
      sentences: [
        {
          arabic: 'أريد كوبا من الشاي، من فضلك.',
          translationRu: 'Я хочу чашку чая, пожалуйста.',
        },
        { arabic: 'هل عندكم قهوة أيضا؟', translationRu: 'У вас есть и кофе?' },
        { arabic: 'نعم، بالتأكيد.', translationRu: 'Да, конечно.' },
      ],
    },
    {
      slug: 'trip-to-cairo',
      title: 'رحلة إلى القاهرة — Поездка в Каир',
      level: CourseLevel.INTERMEDIATE,
      estimatedMinutes: 5,
      sentences: [
        {
          arabic: 'سافرت العائلة إلى القاهرة في الصيف الماضي.',
          translationRu: 'Семья ездила в Каир прошлым летом.',
        },
        {
          arabic: 'زاروا الأهرامات ومتحف الآثار المصرية.',
          translationRu: 'Они посетили пирамиды и Египетский музей.',
        },
        {
          arabic: 'كانت الرحلة ممتعة رغم الحر الشديد.',
          translationRu: 'Поездка была интересной, несмотря на сильную жару.',
        },
      ],
    },
  ];

  for (const passage of readingPassages) {
    await prisma.readingPassage.upsert({
      where: { slug: passage.slug },
      update: {},
      create: passage,
    });
  }

  // Точки — в нормализованных координатах 0..1 (доля стороны холста), не в
  // пикселях. Штрихи — грубое приближение формы буквы прямыми отрезками,
  // не каллиграфически точное написание — этого достаточно для алгоритма
  // сравнения в src/features/writing-practice/similarity.ts, но не для
  // обучения красивому почерку. Уточнение форм — кандидат на отдельную
  // задачу (см. docs/ROADMAP.md).
  const writingExercises: {
    letter: string;
    strokeSequence: { x: number; y: number }[][];
  }[] = [
    {
      letter: 'ا',
      strokeSequence: [
        [
          { x: 0.5, y: 0.1 },
          { x: 0.5, y: 0.35 },
          { x: 0.5, y: 0.6 },
          { x: 0.5, y: 0.9 },
        ],
      ],
    },
    {
      letter: 'ل',
      strokeSequence: [
        [
          { x: 0.55, y: 0.1 },
          { x: 0.55, y: 0.4 },
          { x: 0.55, y: 0.65 },
          { x: 0.5, y: 0.8 },
          { x: 0.4, y: 0.85 },
          { x: 0.3, y: 0.8 },
        ],
      ],
    },
    {
      letter: 'و',
      strokeSequence: [
        [
          { x: 0.6, y: 0.3 },
          { x: 0.5, y: 0.25 },
          { x: 0.4, y: 0.3 },
          { x: 0.35, y: 0.4 },
          { x: 0.4, y: 0.5 },
          { x: 0.5, y: 0.52 },
          { x: 0.58, y: 0.45 },
          { x: 0.55, y: 0.6 },
          { x: 0.5, y: 0.75 },
          { x: 0.45, y: 0.85 },
        ],
      ],
    },
  ];

  let createdWritingExercises = 0;
  for (const exercise of writingExercises) {
    const existing = await prisma.writingExercise.findFirst({
      where: { letter: exercise.letter },
    });
    if (!existing) {
      await prisma.writingExercise.create({ data: exercise });
      createdWritingExercises += 1;
    }
  }

  // meaning — учебный пересказ, не официальный богословский перевод (см.
  // предупреждение в UI, src/features/quran/components/quran-list.tsx).
  // Суры без текста verses (Al-Falaq, An-Nas) — легитимное «текст ещё не
  // добавлен», не ошибка, см. quranVersesSchema.
  const surahs: {
    number: number;
    nameArabic: string;
    nameTransliteration: string;
    nameRu: string;
    verseCount: number;
    revelation: 'MECCAN' | 'MEDINAN';
    verses?: {
      number: number;
      arabic: string;
      transliteration: string;
      meaning: string;
    }[];
  }[] = [
    {
      number: 1,
      nameArabic: 'الفاتحة',
      nameTransliteration: 'Al-Fātiḥa',
      nameRu: 'Открывающая',
      verseCount: 7,
      revelation: 'MECCAN',
      verses: [
        {
          number: 1,
          arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
          transliteration: 'bismillāhi r-raḥmāni r-raḥīm',
          meaning:
            'С именем Бога, милостивого ко всем и особенно милостивого к верующим.',
        },
        {
          number: 2,
          arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
          transliteration: 'al-ḥamdu lillāhi rabbi l-ʿālamīn',
          meaning: 'Хвала принадлежит Богу, Господу всех миров.',
        },
        {
          number: 3,
          arabic: 'الرَّحْمَٰنِ الرَّحِيمِ',
          transliteration: 'ar-raḥmāni r-raḥīm',
          meaning: 'Милостивому ко всем и особенно милостивому к верующим.',
        },
      ],
    },
    {
      number: 112,
      nameArabic: 'الإخلاص',
      nameTransliteration: 'Al-Ikhlāṣ',
      nameRu: 'Очищение веры',
      verseCount: 4,
      revelation: 'MECCAN',
      verses: [
        {
          number: 1,
          arabic: 'قُلْ هُوَ اللَّهُ أَحَدٌ',
          transliteration: 'qul huwa llāhu aḥad',
          meaning: 'Скажи: Он — Бог, единственный.',
        },
        {
          number: 2,
          arabic: 'اللَّهُ الصَّمَدُ',
          transliteration: 'allāhu ṣ-ṣamad',
          meaning: 'Бог, ни в чём не нуждающийся, к которому обращаются все.',
        },
      ],
    },
    {
      number: 113,
      nameArabic: 'الفلق',
      nameTransliteration: 'Al-Falaq',
      nameRu: 'Рассвет',
      verseCount: 5,
      revelation: 'MECCAN',
    },
    {
      number: 114,
      nameArabic: 'الناس',
      nameTransliteration: 'An-Nās',
      nameRu: 'Люди',
      verseCount: 6,
      revelation: 'MECCAN',
    },
  ];

  for (const surah of surahs) {
    await prisma.surah.upsert({
      where: { number: surah.number },
      update: {},
      create: { ...surah, verses: surah.verses ?? undefined },
    });
  }

  // Назначение первого администратора — намеренно нет self-serve UI для
  // этого (см. Role в schema.prisma): единственный способ получить роль
  // ADMIN — попросить владельца базы запустить сид с ADMIN_EMAIL, указав
  // email уже зарегистрированного пользователя (строка в public.users
  // появляется триггером при регистрации, см. docs/AUTH.md — сначала
  // нужно зарегистрироваться в приложении, потом запускать сид).
  const adminEmail = process.env.ADMIN_EMAIL;
  if (adminEmail) {
    const result = await prisma.user.updateMany({
      where: { email: adminEmail },
      data: { role: 'ADMIN' },
    });
    if (result.count === 0) {
      console.warn(
        `ADMIN_EMAIL=${adminEmail} не найден в public.users — сначала зарегистрируйтесь в приложении, затем перезапустите сид.`,
      );
    } else {
      console.log(`Роль ADMIN назначена пользователю ${adminEmail}.`);
    }
  }

  console.log(
    `Seed complete. Course id: ${course.id}. Words created: ${createdWords}. Writing exercises created: ${createdWritingExercises}.`,
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
