# PaperGen AI — Supabase setup (සිංහල)

මේ පියවර සම්පූර්ණ කළාම පමණයි PDF එකෙන් AI model paper එකක් generate කරන්න පුළුවන්. GitHub එකට Supabase/OpenAI secret keys commit කරන්න එපා.

## 1. Supabase project එකක් හදන්න
1. https://supabase.com වෙත ගොස් account එකට sign in වෙන්න.
2. **New project** තෝරලා project එකක් හදන්න.
3. Project එකේ **Project Settings → API** වෙත යන්න.
4. **Project URL** සහ **anon/public key** copy කරගන්න. `service_role` key එක භාවිතා කරන්න එපා.

## 2. GitHub Secrets දාන්න
1. https://github.com/gamax962-beep/papergen-ai2/settings/secrets/actions විවෘත කරන්න.
2. **New repository secret** තෝරලා පහත secrets එකින් එක add කරන්න:

| Secret name | Value |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_ACCESS_TOKEN` | Supabase account → Access Tokens වලින් හදන token |
| `SUPABASE_PROJECT_REF` | Project URL එකේ `https://[PROJECT_REF].supabase.co` කොටස |
| `OPENAI_API_KEY` | OpenAI API key |

**වැදගත්:** OpenAI API key එක GitHub secret එකක් ලෙස පමණක් තබන්න. App code, `.env`, හෝ APK එක තුළ එය දාන්න එපා. Supabase `service_role` key එකත් mobile app එකට දාන්න එපා.

## 3. Backend deploy කරන්න
1. GitHub repository එකේ **Actions** tab එක විවෘත කරන්න.
2. **Deploy Supabase generate-paper function** workflow එක තෝරන්න.
3. **Run workflow** ඔබන්න.
4. Run එක කොළ පාටින් සාර්ථක වූ බව තහවුරු කරන්න.

මෙම workflow එක OpenAI key එක Supabase server secret එකක් ලෙස set කරලා `generate-paper` Edge Function එක deploy කරයි.

## 4. අලුත් APK එක build කරන්න
1. **Actions → Build Android APK** workflow එක තෝරන්න.
2. **Run workflow** ඔබන්න.
3. Build සාර්ථක වූ පසු run එකේ **Artifacts → PaperGen-AI-Android-APK** වෙතින් APK එක download කරන්න.
4. අලුත් APK එක phone එකට install කරන්න. කලින් තිබුණු APK එකෙන් නව environment secrets ලැබෙන්නේ නැහැ.

## 5. පරීක්ෂා කරන්න
- App එක විවෘත කර PDF එකක් තෝරන්න.
- Language සහ question type තෝරන්න.
- **Generate model paper** ඔබන්න.

## Troubleshooting
- **Backend setup needed:** APK build එකට Supabase URL/anon key secrets නොලැබී ඇත. Secrets දෙක පරීක්ෂා කර APK එක නැවත build කරන්න.
- **Function not found / 404:** Deploy workflow එක සාර්ථකද බලන්න.
- **Server is missing OPENAI_API_KEY:** `OPENAI_API_KEY` secret එක පරීක්ෂා කර Deploy workflow එක නැවත run කරන්න.
- **Invalid API key / quota:** OpenAI API key එක සහ API billing/usage සීමාව පරීක්ෂා කරන්න.

## ආරක්ෂාව
Anon/public key එක mobile app එකේ භාවිතයට නිර්මාණය කර ඇති නමුත් Supabase database/storage වෙත ප්‍රවේශය අවශ්‍ය නම් Row Level Security policies නිසි ලෙස සකසන්න. OpenAI key සහ Supabase access token රහසිගතව තබන්න.
