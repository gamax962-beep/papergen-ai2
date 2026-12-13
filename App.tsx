import "react-native-url-polyfill/auto";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator, Alert, AppState, SafeAreaView, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { StatusBar } from "expo-status-bar";
import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false }
}) : null;

type PaperLanguage = "Sinhala" | "English" | "Tamil";
type PaperType = "Mixed" | "MCQ" | "Short answers" | "Structured";
type Difficulty = "Easy" | "Medium" | "Hard" | "Advanced" | "Mixed";
type PaperHistory = {
  id: string; title: string; subject: string | null; language: PaperLanguage;
  paper_text: string; created_at: string; total_marks: number;
};
const languages: PaperLanguage[] = ["Sinhala", "English", "Tamil"];
const translations = {
  Sinhala: {
    tagline: "පාඩම් PDF වලින් ප්‍රශ්න පත්‍ර සකසන්න", eyebrow: "ඔබේ දක්ෂ අධ්‍යයන සහායකයා",
    hero: "ඔබේ පාඩමෙන් ආදර්ශ ප්‍රශ්න පත්‍රයක් සාදන්න.", intro: "PDF පාඩම තෝරන්න. ප්‍රශ්න වර්ගය සහ මට්ටම සකසා AI මඟින් ප්‍රශ්න පත්‍රය සකස් කරගන්න.",
    uploadTitle: "පාඩම් PDF එක තෝරන්න", uploadHint: "ඔබගේ දුරකථනයෙන් PDF ගොනුවක් තෝරන්න",
    lesson: "1. ඔබේ පාඩම", settings: "2. ප්‍රශ්න පත්‍ර සැකසුම්", language: "ප්‍රශ්න පත්‍රයේ භාෂාව",
    type: "ප්‍රශ්න වර්ගය", count: "ප්‍රශ්න ගණන (1–100)", difficulty: "අපහසුතා මට්ටම",
    duration: "විභාග කාලය (මිනිත්තු)", marks: "මුළු ලකුණු", answers: "පිළිතුරු සහ ලකුණු දීමේ ක්‍රමය ඇතුළත් කරන්න",
    grade: "ශ්‍රේණිය / පන්තිය", subject: "විෂය", topic: "පාඩම / මාතෘකාව (විකල්ප)",
    instructions: "අමතර උපදෙස් (විකල්ප)", generate: "✦  ප්‍රශ්න පත්‍රය සාදන්න", generating: "ප්‍රශ්න පත්‍රය සකස් කරමින්…",
    backend: "Backend සම්බන්ධතාව සකස් වෙමින් පවතී.", result: "ඔබේ ප්‍රශ්න පත්‍රය", export: "PDF ලෙස බාගන්න ↗",
    recent: "මෑතකදී සකස් කළ පත්‍ර", empty: "තවමත් ප්‍රශ්න පත්‍ර සකස් කර නැත.",
    footer: "PaperGen AI • දක්ෂව ඉගෙනගන්න, හොඳින් පුහුණු වන්න",
    selectFirst: "පළමුව පාඩම් PDF එකක් තෝරන්න.", backendMissing: "Backend සැකසුම අවශ්‍යයි",
    backendMissingBody: "Supabase URL සහ anon key සකස් කර නැත. GitHub README හි උපදෙස් බලන්න.",
    backendError: "Backend සම්බන්ධතාව අසාර්ථකයි", fileError: "PDF ගොනුව විවෘත කළ නොහැක",
    generateError: "ප්‍රශ්න පත්‍රය සකස් කළ නොහැක", exportError: "PDF ගොනුව සකස් කළ නොහැක",
    ready: "Backend සම්බන්ධයි", loading: "Backend සම්බන්ධ කරමින්…", historyError: "පැරණි ප්‍රශ්න පත්‍ර ලබාගත නොහැක.",
    saved: "Cloud history වෙත සුරැකිණි", fileChanged: "PDF වෙනස් කරන්න", selected: "PDF තෝරා ඇත",
    gradePlaceholder: "උදා: 8 ශ්‍රේණිය", subjectPlaceholder: "උදා: විද්‍යාව", topicPlaceholder: "උදා: විදුලිය",
    instructionPlaceholder: "උදා: පහසු, මධ්‍යම සහ අපහසු ප්‍රශ්න ඇතුළත් කරන්න."
  },
  English: {
    tagline: "Turn lesson PDFs into model papers", eyebrow: "YOUR SMART STUDY ASSISTANT",
    hero: "Create a model paper from your lesson.", intro: "Choose a lesson PDF, customize the question format and difficulty, and let AI prepare a practice paper.",
    uploadTitle: "Choose a lesson PDF", uploadHint: "Select a PDF from your phone",
    lesson: "1. Your lesson", settings: "2. Paper settings", language: "Paper language",
    type: "Question type", count: "Number of questions (1–100)", difficulty: "Difficulty level",
    duration: "Exam duration (minutes)", marks: "Total marks", answers: "Include answer guide and marking scheme",
    grade: "Grade / class", subject: "Subject", topic: "Lesson / topic (optional)",
    instructions: "Extra instructions (optional)", generate: "✦  Generate model paper", generating: "Preparing your paper…",
    backend: "Connecting to the backend.", result: "Your model paper", export: "Export PDF ↗",
    recent: "Recently generated", empty: "No model papers yet.",
    footer: "PaperGen AI • Study smarter, practice better",
    selectFirst: "Please select a lesson PDF first.", backendMissing: "Backend setup required",
    backendMissingBody: "Supabase URL and anon key are not configured. See the GitHub README.",
    backendError: "Backend connection failed", fileError: "Could not open the PDF",
    generateError: "Could not generate the paper", exportError: "Could not create the PDF",
    ready: "Backend connected", loading: "Connecting to backend…", historyError: "Could not load your recent papers.",
    saved: "Saved to cloud history", fileChanged: "Change PDF", selected: "PDF selected",
    gradePlaceholder: "e.g. Grade 8", subjectPlaceholder: "e.g. Science", topicPlaceholder: "e.g. Electricity",
    instructionPlaceholder: "e.g. Include easy, medium and difficult questions."
  },
  Tamil: {
    tagline: "பாட PDF கோப்பிலிருந்து மாதிரி வினாத்தாள்களை உருவாக்குங்கள்", eyebrow: "உங்கள் புத்திசாலி கல்வி உதவியாளர்",
    hero: "உங்கள் பாடத்திலிருந்து மாதிரி வினாத்தாளை உருவாக்குங்கள்.", intro: "பாட PDF-ஐத் தேர்ந்தெடுத்து, வினா வகை மற்றும் கடினத்தன்மையை அமைத்து AI மூலம் பயிற்சி வினாத்தாளை உருவாக்குங்கள்.",
    uploadTitle: "பாட PDF-ஐத் தேர்ந்தெடுக்கவும்", uploadHint: "உங்கள் தொலைபேசியிலிருந்து PDF கோப்பைத் தேர்ந்தெடுக்கவும்",
    lesson: "1. உங்கள் பாடம்", settings: "2. வினாத்தாள் அமைப்புகள்", language: "வினாத்தாள் மொழி",
    type: "வினா வகை", count: "வினாக்களின் எண்ணிக்கை (1–100)", difficulty: "கடினத்தன்மை",
    duration: "தேர்வு நேரம் (நிமிடங்கள்)", marks: "மொத்த மதிப்பெண்கள்", answers: "விடைகள் மற்றும் மதிப்பீட்டு வழிகாட்டியைச் சேர்க்கவும்",
    grade: "தரம் / வகுப்பு", subject: "பாடம்", topic: "பாடம் / தலைப்பு (விருப்பம்)",
    instructions: "கூடுதல் வழிமுறைகள் (விருப்பம்)", generate: "✦  மாதிரி வினாத்தாளை உருவாக்கு", generating: "வினாத்தாள் தயாராகிறது…",
    backend: "Backend இணைக்கப்படுகிறது.", result: "உங்கள் மாதிரி வினாத்தாள்", export: "PDF ஏற்றுமதி ↗",
    recent: "சமீபத்திய வினாத்தாள்கள்", empty: "இன்னும் வினாத்தாள்கள் உருவாக்கப்படவில்லை.",
    footer: "PaperGen AI • சிறப்பாகக் கற்று, சிறப்பாகப் பயிற்சி செய்யுங்கள்",
    selectFirst: "முதலில் பாட PDF-ஐத் தேர்ந்தெடுக்கவும்.", backendMissing: "Backend அமைப்பு தேவை",
    backendMissingBody: "Supabase URL மற்றும் anon key அமைக்கப்படவில்லை. GitHub README-ஐப் பார்க்கவும்.",
    backendError: "Backend இணைப்பு தோல்வியடைந்தது", fileError: "PDF-ஐத் திறக்க முடியவில்லை",
    generateError: "வினாத்தாளை உருவாக்க முடியவில்லை", exportError: "PDF உருவாக்க முடியவில்லை",
    ready: "Backend இணைக்கப்பட்டது", loading: "Backend இணைக்கப்படுகிறது…", historyError: "சமீபத்திய வினாத்தாள்களை ஏற்ற முடியவில்லை.",
    saved: "Cloud history-இல் சேமிக்கப்பட்டது", fileChanged: "PDF மாற்று", selected: "PDF தேர்ந்தெடுக்கப்பட்டது",
    gradePlaceholder: "உதா: தரம் 8", subjectPlaceholder: "உதா: அறிவியல்", topicPlaceholder: "உதா: மின்சாரம்",
    instructionPlaceholder: "உதா: எளிய, நடுத்தர மற்றும் கடினமான வினாக்களைச் சேர்க்கவும்."
  }
} as const;

const typeLabels: Record<PaperLanguage, Record<PaperType, string>> = {
  Sinhala: { Mixed: "මිශ්‍ර", MCQ: "බහුවරණ", "Short answers": "කෙටි පිළිතුරු", Structured: "ව්‍යුහගත" },
  English: { Mixed: "Mixed", MCQ: "MCQ", "Short answers": "Short answers", Structured: "Structured" },
  Tamil: { Mixed: "கலப்பு", MCQ: "பல்தேர்வு", "Short answers": "குறுகிய விடைகள்", Structured: "கட்டமைப்பு" }
};
const difficultyLabels: Record<PaperLanguage, Record<Difficulty, string>> = {
  Sinhala: { Easy: "පහසු", Medium: "මධ්‍යම", Hard: "අපහසු", Advanced: "උසස්", Mixed: "මිශ්‍ර" },
  English: { Easy: "Easy", Medium: "Medium", Hard: "Hard", Advanced: "Advanced", Mixed: "Mixed" },
  Tamil: { Easy: "எளிது", Medium: "நடுத்தரம்", Hard: "கடினம்", Advanced: "மேம்பட்ட", Mixed: "கலப்பு" }
};

export default function App() {
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
  const [grade, setGrade] = useState("");
  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [instructions, setInstructions] = useState("");
  const [language, setLanguage] = useState<PaperLanguage>("Sinhala");
  const [paperType, setPaperType] = useState<PaperType>("Mixed");
  const [questionCount, setQuestionCount] = useState("20");
  const [difficulty, setDifficulty] = useState<Difficulty>("Mixed");
  const [duration, setDuration] = useState("60");
  const [totalMarks, setTotalMarks] = useState("100");
  const [includeAnswers, setIncludeAnswers] = useState(true);
  const [paper, setPaper] = useState("");
  const [history, setHistory] = useState<PaperHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [backendReady, setBackendReady] = useState(false);
  const [backendError, setBackendError] = useState("");
  const t = translations[language];

  useEffect(() => {
    if (!supabase) return;
    if (AppState.currentState === "active") supabase.auth.startAutoRefresh();
    const subscription = AppState.addEventListener("change", state => {
      if (state === "active") supabase.auth.startAutoRefresh();
      else supabase.auth.stopAutoRefresh();
    });
    return () => { subscription.remove(); supabase.auth.stopAutoRefresh(); };
  }, []);

  useEffect(() => {
    let active = true;
    async function connectBackend() {
      if (!supabase) {
        if (active) setBackendError(t.backendMissingBody);
        return;
      }
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (!data.session) {
          const { error: signInError } = await supabase.auth.signInAnonymously();
          if (signInError) throw signInError;
        }
        const { data: rows, error: historyError } = await supabase
          .from("paper_generations")
          .select("id,title,subject,language,paper_text,created_at,total_marks")
          .order("created_at", { ascending: false }).limit(8);
        if (historyError) throw historyError;
        if (active) {
          setHistory((rows || []) as PaperHistory[]);
          setBackendReady(true);
          setBackendError("");
        }
      } catch (error) {
        if (active) setBackendError(error instanceof Error ? error.message : t.backendError);
      }
    }
    void connectBackend();
    return () => { active = false; };
  }, [language]);

  const canGenerate = useMemo(() => !!file && !loading && backendReady, [file, loading, backendReady]);

  async function choosePdf() {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: "application/pdf", copyToCacheDirectory: true, multiple: false });
      if (!result.canceled && result.assets[0]) {
        setFile(result.assets[0]);
        setPaper("");
      }
    } catch {
      Alert.alert(t.fileError, t.fileError);
    }
  }

  async function generatePaper() {
    if (!file) { Alert.alert(t.selectFirst); return; }
    if (!supabase) { Alert.alert(t.backendMissing, t.backendMissingBody); return; }
    if (!backendReady) { Alert.alert(t.backendError, backendError || t.loading); return; }
    const count = Math.max(1, Math.min(100, Number.parseInt(questionCount, 10) || 20));
    const durationValue = Math.max(5, Math.min(300, Number.parseInt(duration, 10) || 60));
    const marksValue = Math.max(1, Math.min(500, Number.parseInt(totalMarks, 10) || 100));
    setLoading(true);
    try {
      const base64 = await FileSystem.readAsStringAsync(file.uri, { encoding: FileSystem.EncodingType.Base64 });
      const { data, error } = await supabase.functions.invoke("generate-paper", {
        body: {
          fileName: file.name, fileBase64: base64, language, paperType, questionCount: count,
          difficulty, durationMinutes: durationValue, totalMarks: marksValue, includeAnswers,
          grade: grade.trim(), subject: subject.trim(), topic: topic.trim(), instructions: instructions.trim()
        }
      });
      if (error) throw error;
      if (!data?.paper) throw new Error(data?.error || t.generateError);
      setPaper(data.paper);
      const { data: rows, error: historyError } = await supabase
        .from("paper_generations")
        .select("id,title,subject,language,paper_text,created_at,total_marks")
        .order("created_at", { ascending: false }).limit(8);
      if (!historyError && rows) setHistory(rows as PaperHistory[]);
      Alert.alert(t.result, t.saved);
    } catch (error) {
      Alert.alert(t.generateError, error instanceof Error ? error.message : t.generateError);
    } finally {
      setLoading(false);
    }
  }

  async function exportPdf() {
    if (!paper) return;
    try {
      const escaped = paper.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const html = `<!doctype html><html lang="si"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>@page{size:A4;margin:18mm}body{font-family:"Noto Sans Sinhala","Noto Sans Tamil",Arial,sans-serif;color:#172033;font-size:12pt;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}h1{font-size:18pt}</style></head><body>${escaped}</body></html>`;
      const result = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(result.uri, { mimeType: "application/pdf", dialogTitle: "PaperGen AI PDF" });
      } else {
        Alert.alert(t.export, result.uri);
      }
    } catch {
      Alert.alert(t.exportError);
    }
  }

  const paperTypes: PaperType[] = ["Mixed", "MCQ", "Short answers", "Structured"];
  const difficulties: Difficulty[] = ["Easy", "Medium", "Hard", "Advanced", "Mixed"];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.logo}><Text style={styles.logoText}>P</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>PaperGen AI</Text>
            <Text style={styles.subtitle}>{t.tagline}</Text>
          </View>
          <View style={styles.statusPill}>
            <View style={[styles.statusDot, backendReady ? styles.statusDotOn : styles.statusDotOff]} />
            <Text style={styles.statusText}>{backendReady ? t.ready : t.loading}</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>{t.eyebrow}</Text>
          <Text style={styles.heroTitle}>{t.hero}</Text>
          <Text style={styles.heroBody}>{t.intro}</Text>
          <View style={styles.heroFooter}><Text style={styles.heroFooterText}>PDF  •  AI  •  A4 PDF</Text><Text style={styles.sparkle}>✦</Text></View>
        </View>

        {!!backendError && <View style={styles.errorBanner}><Text style={styles.errorText}>{t.backendError}: {backendError}</Text></View>}

        <Text style={styles.sectionTitle}>{t.lesson}</Text>
        <TouchableOpacity style={styles.upload} onPress={choosePdf} activeOpacity={0.8}>
          <View style={styles.pdfIcon}><Text style={styles.pdfIconText}>PDF</Text></View>
          <View style={{ flex: 1 }}>
            <Text numberOfLines={1} style={styles.uploadTitle}>{file ? file.name : t.uploadTitle}</Text>
            <Text style={styles.uploadHint}>{file ? t.selected : t.uploadHint}</Text>
          </View>
          <Text style={styles.chevron}>{file ? "↻" : "›"}</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>{t.settings}</Text>
        <Text style={styles.label}>{t.language}</Text>
        <View style={styles.optionRow}>
          {languages.map(value => (
            <TouchableOpacity key={value} onPress={() => setLanguage(value)} style={[styles.chip, language === value && styles.chipActive]}>
              <Text style={[styles.chipText, language === value && styles.chipTextActive]}>{value === "Sinhala" ? "සිංහල" : value === "Tamil" ? "தமிழ்" : "English"}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>{t.grade}</Text>
        <TextInput value={grade} onChangeText={setGrade} style={styles.input} placeholder={t.gradePlaceholder} placeholderTextColor="#98A2B3" />
        <Text style={styles.label}>{t.subject}</Text>
        <TextInput value={subject} onChangeText={setSubject} style={styles.input} placeholder={t.subjectPlaceholder} placeholderTextColor="#98A2B3" />
        <Text style={styles.label}>{t.type}</Text>
        <View style={styles.optionRow}>
          {paperTypes.map(value => (
            <TouchableOpacity key={value} onPress={() => setPaperType(value)} style={[styles.chip, paperType === value && styles.chipActive]}>
              <Text style={[styles.chipText, paperType === value && styles.chipTextActive]}>{typeLabels[language][value]}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.label}>{t.count}</Text>
        <TextInput value={questionCount} onChangeText={setQuestionCount} keyboardType="number-pad" style={styles.input} placeholder="20" placeholderTextColor="#98A2B3" />
        <Text style={styles.label}>{t.difficulty}</Text>
        <View style={styles.optionRow}>
          {difficulties.map(value => (
            <TouchableOpacity key={value} onPress={() => setDifficulty(value)} style={[styles.chip, difficulty === value && styles.chipActive]}>
              <Text style={[styles.chipText, difficulty === value && styles.chipTextActive]}>{difficultyLabels[language][value]}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.fieldRow}>
          <View style={styles.fieldHalf}><Text style={styles.label}>{t.duration}</Text><TextInput value={duration} onChangeText={setDuration} keyboardType="number-pad" style={styles.input} placeholder="60" placeholderTextColor="#98A2B3" /></View>
          <View style={styles.fieldHalf}><Text style={styles.label}>{t.marks}</Text><TextInput value={totalMarks} onChangeText={setTotalMarks} keyboardType="number-pad" style={styles.input} placeholder="100" placeholderTextColor="#98A2B3" /></View>
        </View>
        <TouchableOpacity onPress={() => setIncludeAnswers(value => !value)} style={styles.answerToggle}>
          <View style={[styles.checkBox, includeAnswers && styles.checkBoxActive]}>{includeAnswers && <Text style={styles.checkMark}>✓</Text>}</View>
          <Text style={styles.answerToggleText}>{t.answers}</Text>
        </TouchableOpacity>
        <Text style={styles.label}>{t.topic}</Text>
        <TextInput value={topic} onChangeText={setTopic} style={styles.input} placeholder={t.topicPlaceholder} placeholderTextColor="#98A2B3" />
        <Text style={styles.label}>{t.instructions}</Text>
        <TextInput value={instructions} onChangeText={setInstructions} style={[styles.input, styles.multiline]} multiline placeholder={t.instructionPlaceholder} placeholderTextColor="#98A2B3" />

        <TouchableOpacity style={[styles.primaryButton, !canGenerate && styles.buttonDisabled]} onPress={generatePaper} disabled={!canGenerate} activeOpacity={0.85}>
          {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>{t.generate}</Text>}
        </TouchableOpacity>
        <Text style={styles.footnote}>{backendReady ? t.ready : backendError || t.backend}</Text>

        {paper.length > 0 && (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultTitle}>{t.result}</Text>
              <TouchableOpacity onPress={exportPdf}><Text style={styles.exportText}>{t.export}</Text></TouchableOpacity>
            </View>
            <Text selectable style={styles.paperText}>{paper}</Text>
          </View>
        )}

        <View style={styles.historySection}>
          <Text style={styles.sectionTitle}>{t.recent}</Text>
          {history.length === 0 ? <Text style={styles.emptyText}>{t.empty}</Text> : history.map(item => (
            <TouchableOpacity key={item.id} style={styles.historyItem} onPress={() => setPaper(item.paper_text)}>
              <View style={styles.historyIcon}><Text style={styles.historyIconText}>▤</Text></View>
              <View style={{ flex: 1 }}>
                <Text numberOfLines={1} style={styles.historyTitle}>{item.title || item.subject || "PaperGen AI"}</Text>
                <Text style={styles.historyMeta}>{item.language} • {item.total_marks} marks • {new Date(item.created_at).toLocaleDateString()}</Text>
              </View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.footer}>{t.footer}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F4F6FB" },
  container: { padding: 18, paddingBottom: 44 },
  header: { flexDirection: "row", alignItems: "center", gap: 11, marginBottom: 20 },
  logo: { width: 44, height: 44, borderRadius: 15, backgroundColor: "#172554", alignItems: "center", justifyContent: "center" },
  logoText: { color: "#FFFFFF", fontSize: 25, fontWeight: "900" },
  brand: { color: "#101828", fontSize: 19, fontWeight: "900" },
  subtitle: { color: "#667085", fontSize: 10, marginTop: 3 },
  statusPill: { flexDirection: "row", alignItems: "center", gap: 5, backgroundColor: "#FFFFFF", borderRadius: 20, paddingHorizontal: 9, paddingVertical: 7, maxWidth: 118 },
  statusDot: { width: 7, height: 7, borderRadius: 5 },
  statusDotOn: { backgroundColor: "#12B76A" },
  statusDotOff: { backgroundColor: "#F79009" },
  statusText: { color: "#475467", fontSize: 9, fontWeight: "700" },
  hero: { backgroundColor: "#172554", borderRadius: 24, padding: 22, marginBottom: 24, overflow: "hidden" },
  heroEyebrow: { color: "#A5B4FC", fontSize: 10, fontWeight: "900", letterSpacing: 1.1, marginBottom: 12 },
  heroTitle: { color: "#FFFFFF", fontSize: 25, lineHeight: 34, fontWeight: "900" },
  heroBody: { color: "#D6DDF5", fontSize: 12, lineHeight: 20, marginTop: 10 },
  heroFooter: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 18, paddingTop: 12, borderTopWidth: 1, borderTopColor: "#344477" },
  heroFooterText: { color: "#C7D2FE", fontSize: 10, fontWeight: "700", letterSpacing: 1 },
  sparkle: { color: "#A5B4FC", fontSize: 22 },
  errorBanner: { backgroundColor: "#FEF3F2", borderColor: "#FECDCA", borderWidth: 1, borderRadius: 12, padding: 12, marginBottom: 16 },
  errorText: { color: "#B42318", fontSize: 11, lineHeight: 17 },
  sectionTitle: { color: "#101828", fontSize: 16, fontWeight: "900", marginBottom: 12, marginTop: 5 },
  upload: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D9E0EC", borderStyle: "dashed", borderRadius: 17, padding: 15, flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 24 },
  pdfIcon: { width: 45, height: 45, borderRadius: 13, backgroundColor: "#EEF2FF", alignItems: "center", justifyContent: "center" },
  pdfIconText: { color: "#4338CA", fontSize: 12, fontWeight: "900" },
  uploadTitle: { color: "#101828", fontWeight: "800", fontSize: 13 },
  uploadHint: { color: "#667085", fontSize: 10, marginTop: 4 },
  chevron: { color: "#667085", fontSize: 23 },
  label: { color: "#344054", fontWeight: "800", fontSize: 11, marginBottom: 7, marginTop: 5 },
  optionRow: { flexDirection: "row", flexWrap: "wrap", gap: 7, marginBottom: 13 },
  chip: { borderWidth: 1, borderColor: "#D0D5DD", backgroundColor: "#FFFFFF", borderRadius: 20, paddingVertical: 9, paddingHorizontal: 12 },
  chipActive: { backgroundColor: "#E0E7FF", borderColor: "#6366F1" },
  chipText: { color: "#475467", fontSize: 11, fontWeight: "700" },
  chipTextActive: { color: "#3730A3" },
  input: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D0D5DD", borderRadius: 12, padding: 12, color: "#101828", fontSize: 13, marginBottom: 13 },
  fieldRow: { flexDirection: "row", gap: 10 },
  fieldHalf: { flex: 1 },
  answerToggle: { backgroundColor: "#EEF2FF", borderRadius: 12, padding: 13, marginBottom: 14, flexDirection: "row", alignItems: "center", gap: 10 },
  checkBox: { width: 20, height: 20, borderWidth: 1.5, borderColor: "#98A2B3", borderRadius: 6, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF" },
  checkBoxActive: { backgroundColor: "#4F46E5", borderColor: "#4F46E5" },
  checkMark: { color: "#FFFFFF", fontWeight: "900", fontSize: 13 },
  answerToggleText: { color: "#3730A3", fontSize: 11, fontWeight: "800", flex: 1 },
  multiline: { minHeight: 78, textAlignVertical: "top" },
  primaryButton: { backgroundColor: "#4F46E5", borderRadius: 14, padding: 16, alignItems: "center", marginTop: 5, shadowColor: "#3730A3", shadowOpacity: 0.18, shadowRadius: 8, elevation: 3 },
  buttonDisabled: { opacity: 0.5 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "900" },
  footnote: { color: "#98A2B3", fontSize: 10, textAlign: "center", marginTop: 9 },
  resultCard: { backgroundColor: "#FFFFFF", borderRadius: 18, padding: 16, marginTop: 24, borderWidth: 1, borderColor: "#E4E7EC" },
  resultHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  resultTitle: { color: "#101828", fontSize: 16, fontWeight: "900", flex: 1 },
  exportText: { color: "#4338CA", fontWeight: "900", fontSize: 11 },
  paperText: { color: "#344054", fontSize: 13, lineHeight: 23, marginTop: 12 },
  historySection: { marginTop: 26 },
  emptyText: { color: "#98A2B3", fontSize: 12, paddingVertical: 12 },
  historyItem: { flexDirection: "row", alignItems: "center", gap: 11, backgroundColor: "#FFFFFF", borderRadius: 13, borderWidth: 1, borderColor: "#EAECF0", padding: 12, marginBottom: 8 },
  historyIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: "#F2F4F7", alignItems: "center", justifyContent: "center" },
  historyIconText: { color: "#475467", fontSize: 18 },
  historyTitle: { color: "#344054", fontSize: 12, fontWeight: "800" },
  historyMeta: { color: "#98A2B3", fontSize: 10, marginTop: 4 },
  footer: { textAlign: "center", color: "#98A2B3", fontSize: 10, marginTop: 28 }
});
