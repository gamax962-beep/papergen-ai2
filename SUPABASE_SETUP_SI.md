# PaperGen AI — Backend සහ APK සැකසුම (සිංහල)

PaperGen AI එක Google Gemini AI සහ Supabase භාවිතා කරයි. Backend එකේ API key එක ආරක්ෂිතව තබා, සෑම පරිශීලකයෙකුටම තමන්ගේ ප්‍රශ්න පත්‍ර History එක ලබාදෙයි.

## 1. Supabase Project එක සාදන්න

1. [Supabase Dashboard](https://supabase.com/dashboard) වෙත ගොස් sign in වෙන්න.
2. **New project** තෝරා project එකක් සාදන්න.
3. **Project Settings → API** වෙතින් Project URL සහ anon/public key ලබාගන්න.
4. **Authentication → Sign In / Providers** වෙත ගොස් **Anonymous sign-ins** සක්‍රිය කරන්න. මෙය අත්‍යවශ්‍යයි.
5. service_role key එක කිසිවිටෙක App එකට හෝ GitHub public source code එකට දාන්න එපා.

## 2. Gemini API Key එක ලබාගන්න

1. [Google AI Studio API keys](https://aistudio.google.com/app/apikey) විවෘත කරන්න.
2. Google account එකෙන් sign in වී API key එකක් සාදන්න.
3. Key එක රහසිගතව තබන්න. Source code එකට හෝ Chat එකට paste කරන්න එපා.

## 3. Database එක සකස් කරන්න

1. Supabase Dashboard → **SQL Editor** → **New query** යන්න.
2. GitHub repository එකේ `supabase/migrations/20261213000000_create_paper_generations.sql` ගොනුව විවෘත කරන්න.
3. එහි සම්පූර්ණ SQL code එක copy කර SQL Editor එකට paste කරන්න.
4. **Run** ඔබන්න.

මෙම Table එකෙන් පරිශීලකයාට තමන්ගේම History records පමණක් පෙනේ. App එකෙන් සෘජුව History records ඇතුළත් කිරීම හෝ වෙනස් කිරීම අවහිර කර ඇත.

## 4. GitHub Actions Secrets එක් කරන්න

[GitHub Actions Secrets](https://github.com/gamax962-beep/papergen-ai2/settings/secrets/actions) වෙත ගොස් පහත Repository secrets පහම එක් කරන්න:

| Secret name | ලබාදිය යුතු අගය |
|---|---|
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase Project URL |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon/public key |
| `SUPABASE_ACCESS_TOKEN` | Supabase Account → Access Tokens වෙතින් token |
| `SUPABASE_PROJECT_REF` | Project URL එකේ `https://PROJECT_REF.supabase.co` කොටස |
| `GEMINI_API_KEY` | Google AI Studio API key |

**වැදගත්:** Gemini key එක සහ service_role key එක APK එකට ඇතුළත් නොවේ. ඒවා server-side රහසිගතව තබාගන්න.

## 5. Backend එක Deploy කරන්න

1. GitHub repository → **Actions** වෙත යන්න.
2. **Deploy Supabase generate-paper function** තෝරන්න.
3. **Run workflow** ඔබන්න. Branch selector එකෙන් අදාළ branch එක තෝරන්න.
4. Workflow එක සාර්ථක වූ විට Gemini API key එක Supabase secret එකක් ලෙස සුරැකී Edge Function එක deploy වේ.

## 6. Android APK එක සාදන්න

1. GitHub → **Actions** → **Build Android APK** යන්න.
2. **Run workflow** ඔබන්න. Feature branch එකේ නවතම code එක build කිරීමට branch selector එකෙන් එම branch එක තෝරන්න.
3. TypeScript check සහ Android release build අවසන් වනතුරු රැඳී සිටින්න.
4. Workflow එක සාර්ථක වූ පසු එහි **Artifacts** කොටසෙන් `PaperGen-AI-Android-APK` download කරන්න.
5. ZIP එක extract කර APK එක Android දුරකථනයට දමා install කරන්න. අවශ්‍ය නම් Android Settings තුළ මෙම source එකෙන් install කිරීමට අවසර දෙන්න.

## 7. App එක පරීක්ෂා කරන්න

1. App එක විවෘත කර PDF පාඩමක් තෝරන්න.
2. භාෂාව, ශ්‍රේණිය, විෂය, ප්‍රශ්න වර්ගය, ගණන, අපහසුතාව, කාලය සහ මුළු ලකුණු තෝරන්න.
3. පිළිතුරු මාර්ගෝපදේශය අවශ්‍යද තීරණය කර **ප්‍රශ්න පත්‍රය සාදන්න** ඔබන්න.
4. සකස් කළ පත්‍රය PDF ලෙස Export කරන්න. පසුව History එකෙන් නැවත විවෘත කරන්න.

## ගැටලු විසඳීම

- **Backend setup required:** GitHub secrets තුළ Supabase URL සහ anon key පරීක්ෂා කර APK එක නැවත build කරන්න.
- **Anonymous sign-in failed:** Supabase Authentication settings තුළ Anonymous sign-ins සක්‍රියද බලන්න.
- **Database relation/table missing:** SQL migration එක SQL Editor තුළ සාර්ථකව Run කර තිබේද බලන්න.
- **Function not found:** Deploy workflow එක සාර්ථකව අවසන් වී තිබේද බලන්න.
- **AI service is not configured:** `GEMINI_API_KEY` secret එක පරීක්ෂා කර Deploy workflow එක නැවත run කරන්න.
- **429 / usage limit:** එක් පරිශීලකයෙකුට පැයකට ප්‍රශ්න පත්‍ර 5ක් පමණක් සකස් කළ හැක. Gemini provider quota එකද බලපායි.
- **PDF too large:** 12 MB ට අඩු PDF එකක් තෝරන්න.
- **APK build failed:** Actions run එකේ Build logs බලන්න; TypeScript errors තිබේ නම් ඒවා නිවැරදි කළ යුතුයි.

AI මඟින් සාදන ප්‍රශ්න සහ පිළිතුරු විධිමත් විභාගයක භාවිතා කිරීමට පෙර ගුරුවරයෙකු විසින් පරීක්ෂා කරන්න.
