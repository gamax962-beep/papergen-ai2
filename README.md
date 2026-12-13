# PaperGen AI

PaperGen AI is a mobile study assistant that turns lesson PDFs into practice/model examination papers.

## Features
- Import PDF lesson notes from a phone.
- Extract text from supported PDFs.
- Generate MCQ, short-answer, and structured questions from the supplied lesson.
- Generate an answer guide.
- Export a paper to PDF and share it.
- Keep generated papers in the app during the current session.

## Stack
- Expo + React Native + TypeScript
- Expo Document Picker, Print, and Sharing
- Supabase for secure server-side AI requests and optional persistence
- OpenAI API (server-side only; never put the secret API key in the mobile app)

## Setup
1. Install Node.js LTS.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in the Supabase project URL and anon key.
4. Run `npx expo start`.

## Backend
The app expects an optional Supabase Edge Function named `generate-paper`. Set the OpenAI API key as a Supabase secret, not as an Expo public variable. See `supabase/functions/generate-paper/README.md`.

## Project status
Initial mobile app scaffold. AI generation requires the Supabase Edge Function and its secret to be deployed and configured.
