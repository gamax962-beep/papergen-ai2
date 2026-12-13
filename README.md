# PaperGen AI

PaperGen AI is a Sinhala-first Expo mobile app that turns school lesson PDFs into practice/model papers in Sinhala, English, or Tamil.

## Features

- PDF lesson picker for Android and iOS.
- Sinhala, English, and Tamil interface and generated papers.
- Grade/class, subject, lesson/topic, and custom instructions.
- Mixed, MCQ, short-answer, and structured paper formats.
- 1–100 questions, five difficulty levels, exam duration, and total marks.
- Optional answer guide and marking scheme.
- AI generation grounded in the uploaded lesson PDF using Google Gemini.
- Export/share the generated paper as an A4 PDF.
- Anonymous Supabase sign-in and private cloud history for each installation/account.
- Server-side hourly generation quota, input validation, and Row Level Security.
- GitHub Actions workflows for Supabase deployment and Android APK builds.

## Stack

- Expo SDK 54, React Native, TypeScript
- Supabase Auth, Postgres, Row Level Security, and Edge Functions
- Google Gemini 2.5 Flash PDF input
- GitHub Actions Android release APK build

## Local development

Install Node.js 20 LTS, then:

```bash
npm install
cp .env.example .env
npx expo start
```

On Windows PowerShell, use `Copy-Item .env.example .env`. Add your Supabase project URL and anon/public key to `.env`. Never put the Gemini API key or Supabase service-role key in the mobile app.

## Backend setup

Follow the complete Sinhala guide in [SUPABASE_SETUP_SI.md](./SUPABASE_SETUP_SI.md). In summary:

1. Create a Supabase project and enable anonymous sign-ins.
2. Run `supabase/migrations/20261213000000_create_paper_generations.sql` in Supabase Dashboard → SQL Editor.
3. Add the required GitHub Actions repository secrets.
4. Run the **Deploy Supabase generate-paper function** workflow.
5. Run the **Build Android APK** workflow.

The Edge Function verifies the caller's Supabase session, validates the PDF and generation settings, enforces a per-user limit of five successful papers per hour, calls Gemini using a server-only API key, and stores the generated paper in the database. The service-role key is used only inside the Edge Function and is never included in the app bundle.

## GitHub Actions secrets

- `EXPO_PUBLIC_SUPABASE_URL`: Supabase Project URL.
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`: Supabase anon/public key.
- `SUPABASE_ACCESS_TOKEN`: Supabase personal access token (backend deploy workflow).
- `SUPABASE_PROJECT_REF`: Supabase project reference.
- `GEMINI_API_KEY`: Google AI Studio API key (backend deploy workflow).

The APK workflow embeds only the public Supabase URL and anon key. Keep all private keys in GitHub Actions/Supabase secrets.

## Build an installable Android APK

The repository workflow uses Expo prebuild and Gradle to produce a signed release APK:

1. Open GitHub → Actions → **Build Android APK**.
2. Select **Run workflow**. If building a feature branch, select that branch in the branch selector.
3. Wait for the TypeScript check and Android build to finish.
4. Download the `PaperGen-AI-Android-APK` artifact from the successful workflow run.

The artifact is retained by GitHub Actions for 14 days. A Google Play Store release should use an Android App Bundle (AAB), not this direct-install APK.

## Privacy and usage

- Anonymous users can read and delete only their own paper history; clients cannot directly insert or modify history rows.
- Gemini and Supabase service credentials remain server-side.
- The Edge Function limits each user to five generated papers per rolling hour.
- Use reasonably small PDFs (approximately 12 MB or less).
- Review generated questions and answers before using them for formal assessment. AI output can contain mistakes.

## Project structure

```
App.tsx
app.json
package.json
eas.json
supabase/
  config.toml
  migrations/
  functions/generate-paper/
.github/workflows/
```
