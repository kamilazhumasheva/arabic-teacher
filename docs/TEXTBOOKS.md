# Загрузка учебников и генерация уроков

## Как это устроено

```
TextbookUploadForm (админ-панель, /admin/textbooks)
  -> uploadTextbookAction (Server Action)
       -> uploadAndProcessTextbook()  (src/server/services/textbook.service.ts)
            -> Supabase Storage: загрузка PDF в приватный бакет "textbooks"
                 (через сервисную роль, src/shared/lib/supabase/admin.ts)
            -> pdf-parse: извлечение текстового слоя PDF
            -> textbook.repository: сохранение Textbook (status READY/FAILED)

GenerateLessonButton (на каждый готовый учебник)
  -> generateLessonAction (Server Action)
       -> generateLessonFromTextbook()  (тот же textbook.service.ts)
            -> Claude API, системный промпт — LESSON_GENERATION_SYSTEM_PROMPT
                 (src/features/admin/generation-prompt.ts)
            -> валидация ответа как строгого JSON (zod,
                 src/features/admin/schemas.ts)
            -> textbook.repository: сохранение GeneratedLesson (status DRAFT)

PublishLessonButton (на каждый черновик со статусом DRAFT)
  -> publishLessonAction (Server Action)
       -> publishGeneratedLesson()  (тот же textbook.service.ts)
            -> course.repository: общий курс "Материалы из учебников"
                 (from-textbooks) -> модуль на учебник -> Lesson (VOCABULARY)
            -> vocabulary.repository: создание VocabularyWord для каждого
                 слова черновика (пропускает совпадения по написанию)
            -> textbook.repository: GeneratedLesson.status = PUBLISHED
```

Все операции с БД идут только через `src/server/repositories/*`
(правило проекта — см. `docs/ARCHITECTURE.md`).

## Модель данных

- **Textbook** — метаданные загруженного PDF: путь в Storage, число
  страниц, извлечённый текст (`extractedText`), статус
  (`PROCESSING | READY | FAILED`), сообщение об ошибке при неудаче.
- **GeneratedLesson** — черновик урока: JSON-контент (заголовок, краткое
  описание, словарь, грамматические заметки, задания с выбором ответа),
  статус (`DRAFT | PUBLISHED | REJECTED`), ссылка на исходный учебник.

Подробное описание полей — в `prisma/schema.prisma` и `docs/DATABASE.md`.

## Настройка

1. Примените миграцию `supabase/migrations/0003_create_textbooks_bucket.sql`
   в Supabase Dashboard → SQL Editor — она создаёт приватный бакет
   `textbooks`.
2. Убедитесь, что в `.env.local` заполнен `SUPABASE_SERVICE_ROLE_KEY`
   (нужен для загрузки в приватный бакет и генерации уроков — сервис
   использует клиент с сервисной ролью, см.
   `src/shared/lib/supabase/admin.ts`).
3. `ANTHROPIC_API_KEY` должен быть задан — генерация урока использует
   тот же Claude API, что и чат с ИИ (см. `docs/AI_TUTOR.md`).
4. `npm run db:push` — создаст таблицы `textbooks` и `generated_lessons`.

## Известные ограничения

- **Сканы без текстового слоя не поддерживаются.** `pdf-parse` читает
  только встроенный текст PDF; если учебник — набор изображений страниц,
  извлечение вернёт пустую строку, и учебник получит статус `FAILED` с
  понятным сообщением. OCF/OCR-распознавание сканов — кандидат на
  отдельную задачу.
- **Одна генерация = один фрагмент, не вся книга.** В API уходят первые
  ~12 000 символов извлечённого текста (`MAX_SOURCE_CHARS_FOR_GENERATION`
  в `textbook.service.ts`) — этого достаточно для одного черновика урока,
  но не для чанкинга целой книги на много уроков. Полноценный пайплайн
  «разбить книгу на уроки по главам» — следующий шаг.
- **Публикация переносит только словарь, не грамматику и задания.**
  `publishGeneratedLesson()` создаёт реальные Course/Module/Lesson и
  `VocabularyWord`, но `grammarNotes` и `exercises` из черновика никуда не
  сохраняются — у модели `Lesson` нет поля для произвольного контента.
  Полноценное хранение грамматики/заданий требует изменения схемы —
  кандидат на отдельную задачу.
- **Публикация необратима.** После публикации `GeneratedLesson` помечается
  `PUBLISHED` и кнопка публикации скрывается; повторная публикация того же
  черновика не создаёт вторую копию урока (см. проверку статуса в
  `publishGeneratedLesson()`), но отмены/отката пока нет.
- **Лимит размера файла** — 20 МБ (`MAX_FILE_SIZE_BYTES`), настраивается
  в `textbook.service.ts`.

Доступ к `/admin` (и, соответственно, ко всему в этом документе) требует
роли `ADMIN` — см. раздел «Роли и `/admin`» в `docs/AUTH.md`.
