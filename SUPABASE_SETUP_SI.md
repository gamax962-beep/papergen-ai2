# PaperGen AI — Backend setup (සිංහල)

AI PDF processing සඳහා Google Gemini API භාවිතා කරයි. Gemini සහ Supabase free-tier quota/availability සීමා වෙනස් විය හැකි අතර quota ඉක්මවූ විට 429 error ලැබිය හැක.

## 1. Supabase project එක
1. https://supabase.com/dashboard වෙත ගොස් GitHub මඟින් sign in වෙන්න.
2. New project තෝරා PaperGen-AI ලෙස project එකක් සාදන්න.
3. Project Settings → API වෙතින් Project URL සහ anon/public key ලබාගන්න.
4. service_role key එක app එකට දාන්න එපා.

## 2. Gemini API key එක
1. https://aistudio.google.com/app/apikey විවෘත කරන්න.
2. Google account එකෙන් sign in වී Create API key තෝරන්න.
3. Key එක රහසිගතව තබන්න. Source code එකට හෝ chat එකට paste කරන්න එපා.

## 3. GitHub Actions secrets
https://github.com/gamax962-beep/papergen-ai2/settings/secrets/actions වෙත ගොස් පහත Repository secrets පහ add කරන්න:

| Secret name | Value |
|---|---|
| EXPO_PUBLIC_SUPABASE_URL | Supabase Project URL |
| EXPO_PUBLIC_SUPABASE_ANON_KEY | Supabase anon/public key |
| SUPABASE_ACCESS_TOKEN | Supabase Account → Access Tokens වෙතින් token |
| SUPABASE_PROJECT_REF | Project URL එකේ https://PROJECT_REF.supabase.co කොටස |
| GEMINI_API_KEY | Google AI Studio API key |

## 4. Backend deploy කිරීම
1. GitHub repository → Actions වෙත යන්න.
2. Deploy Supabase generate-paper function තෝරන්න.
3. Run workflow ඔබන්න.
4. Job එක සාර්ථක වූ විට Gemini key එක Supabase server secret එකක් ලෙස සුරැකී Edge Function එක deploy වේ.

## 5. Android APK build කිරීම
1. Actions → Build Android APK → Run workflow.
2. Build සාර්ථක වූ පසු Artifacts → PaperGen-AI-Android-APK download කරන්න.
3. අලුත් APK එක phone එකට install කරන්න.

## 6. පරීක්ෂා කිරීම
PDF එකක් තෝරා Sinhala/English/Tamil, paper type සහ question count තෝරා Generate model paper ඔබන්න.

## ගැටලු
- Backend setup needed: EXPO_PUBLIC_SUPABASE_URL සහ EXPO_PUBLIC_SUPABASE_ANON_KEY secrets පරීක්ෂා කර APK නැවත build කරන්න.
- Function not found: Deploy workflow සාර්ථකද බලන්න.
- Server is missing GEMINI_API_KEY: secret එක පරීක්ෂා කර Deploy workflow එක නැවත run කරන්න.
- 429 / quota: Gemini free-tier request quota ඉක්මවා ඇත; පසුව නැවත උත්සාහ කරන්න.
- PDF too large: කුඩා PDF එකක් භාවිතා කරන්න.

ප්‍රශ්න සහ පිළිතුරු විභාගයට භාවිතා කිරීමට පෙර පරීක්ෂා කරන්න.
