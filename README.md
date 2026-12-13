# PaperGen AI

PaperGen AI is an Expo mobile app for turning school lesson PDFs into practice/model papers in Sinhala, English, or Tamil.

## Included features
- Select a PDF lesson from an Android/iOS device.
- Choose Sinhala, English, or Tamil.
- Generate mixed, MCQ, short-answer, or structured papers.
- Set the question count, difficulty (Easy, Medium, Hard, Advanced, or Mixed), exam duration, total marks, and optional topic/instructions.
- Optionally include or omit the answer guide.
- Generate an answer guide and export/share the paper as PDF.
- Keep the Gemini API key safely on the server in a Supabase Edge Function.

## Technology
- Expo SDK 54, React Native, TypeScript
- Supabase Edge Functions
- Google Gemini API with PDF input

## Run the mobile app
Install Node.js LTS, then run:

```bash
npm install
cp .env.example .env
npx expo start
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

Add your Supabase project URL and anon key to `.env`. Never put the Gemini API key in the mobile app.

## Configure Supabase and AI generation
1. Create a project at https://supabase.com.
2. Install the Supabase CLI and sign in.
3. Link the project: `supabase link --project-ref YOUR_PROJECT_REF`.
4. Set the server-side secret: `supabase secrets set OPENAI_API_KEY=YOUR_OPENAI_API_KEY`.
5. Deploy the function: `supabase functions deploy generate-paper`.

The app calls the `generate-paper` function. Advanced settings are sent to the function and included in the AI prompt. It uploads the selected PDF to OpenAI, requests a paper grounded in the PDF, and deletes the temporary OpenAI file on a best-effort basis.

## Build an Android APK
Install EAS CLI and sign in:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile preview
```

The `preview` profile is configured to produce an installable APK. For a store release, use the production profile and complete Google Play setup.

## Important notes
- AI generation requires a configured Supabase project, deployed Edge Function, and an available Gemini API account.
- The function rejects oversized PDF requests; use a reasonably small PDF.
- User accounts and cloud paper history are not included in this initial scaffold.
- Generated questions are for practice. Review the answer guide before formal use.
- Do not upload documents containing sensitive personal information unless you have permission.

## Project structure
```
App.tsx
app.json
package.json
tsconfig.json
.env.example
eas.json
supabase/
  config.toml
  functions/generate-paper/
    index.ts
    README.md
```


## Sinhala setup guide
See [SUPABASE_SETUP_SI.md](./SUPABASE_SETUP_SI.md) for the complete Sinhala instructions to configure GitHub Actions secrets, deploy the Supabase Edge Function, and rebuild the Android APK.
