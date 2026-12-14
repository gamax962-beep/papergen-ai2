# PaperGen AI

PaperGen turns a lesson PDF into an editable model paper and a separate teacher answer guide. This workspace is built with Next.js App Router, PostgreSQL, Drizzle ORM, and a responsive installable PWA interface.

## Features

- PDF upload with server-side text extraction (up to 15 MB).
- Question count, format, difficulty, grade, subject, language, Bloom-style learning focus, topic focus, and extra instructions.
- Mixed, multiple-choice, short-answer, structured, and true/false question formats.
- Optional answer guide, editable question wording, saved paper library, and delete/update operations.
- Print / Save as PDF actions that use the browser print engine for Sinhala, Tamil, and English glyph support.
- Installable PWA manifest and Android-sized icons. On Android, use Chrome's **Install app** / **Add to Home screen** action.
- Generated papers, settings, questions, and short source excerpts are stored in PostgreSQL. The original PDF and full extracted lesson text are not stored.

## Local setup

1. Copy `.env.example` to `.env` and set `DATABASE_URL` for your PostgreSQL instance.
2. Install dependencies with `npm install`.
3. Apply the Drizzle schema with `npx drizzle-kit push`.
4. Run `npm run dev` and open `http://localhost:3000`.

The database schema is in `src/db/schema.ts`. AI generation is optional: set `GEMINI_API_KEY` (or `GOOGLE_API_KEY`) or `OPENAI_API_KEY` on the server. API keys are never sent to the browser. When no key is configured or an AI provider is unavailable, PaperGen makes a lesson-grounded local draft and clearly identifies it as a draft. Scanned/image-only PDFs need OCR before upload.

## API routes

- `POST /api/generate` — accepts multipart `file` and JSON `config`, extracts the PDF text, generates questions, and stores the paper.
- `GET /api/papers` — returns the latest 30 saved paper summaries.
- `GET /api/papers/:id` — loads a complete paper and answer guide.
- `PUT /api/papers/:id` — saves edited title/questions.
- `DELETE /api/papers/:id` — removes a saved paper.
- `GET /api/health` — checks the PostgreSQL connection.

## Android app packaging

The project is delivered as an installable web app. A native, signed `.apk` is **not** included: this build environment has no Android SDK, Java, Gradle, app-signing key, or EAS build credentials. After deploying this app over HTTPS, Android users can install it from Chrome's browser menu; that produces a home-screen app without a separate APK download. A distributable native APK requires an Android wrapper/build pipeline and signing credentials.
