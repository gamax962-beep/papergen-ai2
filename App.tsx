import React, { useMemo, useState } from "react";
import {
  ActivityIndicator, Alert, SafeAreaView, ScrollView, StyleSheet,
  Text, TextInput, TouchableOpacity, View
} from "react-native";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { StatusBar } from "expo-status-bar";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseAnonKey
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

type PaperLanguage = "Sinhala" | "English" | "Tamil";
type PaperType = "Mixed" | "MCQ" | "Short answers" | "Structured";
type Difficulty = "Easy" | "Medium" | "Hard" | "Advanced" | "Mixed";

export default function App() {
  const [file, setFile] = useState<DocumentPicker.DocumentPickerAsset | null>(null);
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
  const [loading, setLoading] = useState(false);

  const canGenerate = useMemo(() => !!file && !loading, [file, loading]);

  async function choosePdf() {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
        multiple: false
      });
      if (!result.canceled && result.assets[0]) {
        setFile(result.assets[0]);
        setPaper("");
      }
    } catch {
      Alert.alert("Could not open file", "Please try selecting the PDF again.");
    }
  }

  async function generatePaper() {
    if (!file) {
      Alert.alert("Select a lesson PDF", "Choose a PDF lesson before generating a paper.");
      return;
    }
    if (!supabase) {
      Alert.alert(
        "Backend setup needed",
        "The app interface is ready. Add your Supabase URL and anon key to .env, then deploy the generate-paper Edge Function. See the README."
      );
      return;
    }
    const count = Math.max(1, Math.min(100, Number.parseInt(questionCount, 10) || 20));
    setLoading(true);
    try {
      const base64 = await FileSystem.readAsStringAsync(file.uri, {
        encoding: FileSystem.EncodingType.Base64
      });
      const { data, error } = await supabase.functions.invoke("generate-paper", {
        body: {
          fileName: file.name,
          fileBase64: base64,
          language,
          paperType,
          questionCount: count,
          difficulty,
          durationMinutes: Math.max(5, Math.min(300, Number.parseInt(duration, 10) || 60)),
          totalMarks: Math.max(1, Math.min(500, Number.parseInt(totalMarks, 10) || 100)),
          includeAnswers,
          topic: topic.trim(),
          instructions: instructions.trim()
        }
      });
      if (error) throw error;
      if (!data?.paper) throw new Error(data?.error || "The AI returned an empty paper.");
      setPaper(data.paper);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Please try again.";
      Alert.alert("Paper generation failed", message);
    } finally {
      setLoading(false);
    }
  }

  async function exportPdf() {
    if (!paper) return;
    try {
      const escaped = paper.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      const html = `<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body style="font-family:Arial,sans-serif;padding:28px;line-height:1.65;white-space:pre-wrap">${escaped}</body></html>`;
      const result = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(result.uri, { mimeType: "application/pdf", dialogTitle: "Share model paper" });
      } else {
        Alert.alert("PDF saved", result.uri);
      }
    } catch {
      Alert.alert("Export failed", "Could not create the PDF. Please try again.");
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View style={styles.logo}><Text style={styles.logoText}>P</Text></View>
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>PaperGen AI</Text>
            <Text style={styles.subtitle}>Turn your lesson notes into practice papers</Text>
          </View>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroEyebrow}>SMART STUDY ASSISTANT</Text>
          <Text style={styles.heroTitle}>Create a model paper{ "\n" }from your lesson PDF.</Text>
          <Text style={styles.heroBody}>Upload a lesson, choose your paper settings, and generate questions based on its content.</Text>
        </View>

        <Text style={styles.sectionTitle}>1. Choose your lesson</Text>
        <TouchableOpacity style={styles.upload} onPress={choosePdf} activeOpacity={0.8}>
          <Text style={styles.uploadIcon}>PDF</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.uploadTitle}>{file ? file.name : "Select a PDF lesson"}</Text>
            <Text style={styles.uploadHint}>{file ? "PDF selected • Tap to change" : "Choose a PDF from your phone"}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </TouchableOpacity>

        <Text style={styles.sectionTitle}>2. Customize your paper</Text>
        <Text style={styles.label}>Language</Text>
        <View style={styles.optionRow}>
          {(["Sinhala", "English", "Tamil"] as PaperLanguage[]).map(value => (
            <TouchableOpacity key={value} onPress={() => setLanguage(value)} style={[styles.chip, language === value && styles.chipActive]}>
              <Text style={[styles.chipText, language === value && styles.chipTextActive]}>{value}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Question type</Text>
        <View style={styles.optionRow}>
          {(["Mixed", "MCQ", "Short answers", "Structured"] as PaperType[]).map(value => (
            <TouchableOpacity key={value} onPress={() => setPaperType(value)} style={[styles.chip, paperType === value && styles.chipActive]}>
              <Text style={[styles.chipText, paperType === value && styles.chipTextActive]}>{value}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Number of questions (1–100)</Text>
        <TextInput value={questionCount} onChangeText={setQuestionCount} keyboardType="number-pad" style={styles.input} placeholder="20" placeholderTextColor="#9AA3B2" />

        <Text style={styles.label}>Difficulty level</Text>
        <View style={styles.optionRow}>
          {(["Easy", "Medium", "Hard", "Advanced", "Mixed"] as Difficulty[]).map(value => (
            <TouchableOpacity key={value} onPress={() => setDifficulty(value)} style={[styles.chip, difficulty === value && styles.chipActive]}>
              <Text style={[styles.chipText, difficulty === value && styles.chipTextActive]}>{value}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.fieldRow}>
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Exam duration (minutes)</Text>
            <TextInput value={duration} onChangeText={setDuration} keyboardType="number-pad" style={styles.input} placeholder="60" placeholderTextColor="#9AA3B2" />
          </View>
          <View style={styles.fieldHalf}>
            <Text style={styles.label}>Total marks</Text>
            <TextInput value={totalMarks} onChangeText={setTotalMarks} keyboardType="number-pad" style={styles.input} placeholder="100" placeholderTextColor="#9AA3B2" />
          </View>
        </View>
        <TouchableOpacity onPress={() => setIncludeAnswers(value => !value)} style={styles.answerToggle}>
          <Text style={styles.answerToggleText}>{includeAnswers ? "☑" : "□"}  Include separate answer guide and marking scheme</Text>
        </TouchableOpacity>

        <Text style={styles.label}>Lesson / topic (optional)</Text>
        <TextInput value={topic} onChangeText={setTopic} style={styles.input} placeholder="e.g. Grade 8 Science – Electricity" placeholderTextColor="#9AA3B2" />

        <Text style={styles.label}>Extra instructions (optional)</Text>
        <TextInput value={instructions} onChangeText={setInstructions} style={[styles.input, styles.multiline]} multiline placeholder="e.g. Include easy, medium and difficult questions." placeholderTextColor="#9AA3B2" />

        <TouchableOpacity style={[styles.primaryButton, !canGenerate && styles.buttonDisabled]} onPress={generatePaper} disabled={!canGenerate} activeOpacity={0.85}>
          {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryButtonText}>✦  Generate model paper</Text>}
        </TouchableOpacity>
        <Text style={styles.footnote}>Your PDF is sent to your configured backend for question generation.</Text>

        {paper.length > 0 && (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Text style={styles.sectionTitle}>Your model paper</Text>
              <TouchableOpacity onPress={exportPdf}><Text style={styles.exportText}>Export PDF ↗</Text></TouchableOpacity>
            </View>
            <Text selectable style={styles.paperText}>{paper}</Text>
          </View>
        )}
        <Text style={styles.footer}>PaperGen AI • Study smarter, practice better</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F5F7FB" },
  container: { padding: 20, paddingBottom: 44 },
  header: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 22 },
  logo: { width: 46, height: 46, borderRadius: 15, backgroundColor: "#172554", alignItems: "center", justifyContent: "center" },
  logoText: { color: "#FFFFFF", fontSize: 26, fontWeight: "900" },
  brand: { color: "#101828", fontSize: 20, fontWeight: "800" },
  subtitle: { color: "#667085", fontSize: 12, marginTop: 2 },
  hero: { backgroundColor: "#172554", borderRadius: 24, padding: 22, marginBottom: 26 },
  heroEyebrow: { color: "#A5B4FC", fontSize: 10, fontWeight: "800", letterSpacing: 1.5, marginBottom: 12 },
  heroTitle: { color: "#FFFFFF", fontSize: 27, lineHeight: 34, fontWeight: "800" },
  heroBody: { color: "#D6DDF5", fontSize: 13, lineHeight: 20, marginTop: 10 },
  sectionTitle: { color: "#101828", fontSize: 17, fontWeight: "800", marginBottom: 13, marginTop: 6 },
  upload: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D9E0EC", borderStyle: "dashed", borderRadius: 16, padding: 16, flexDirection: "row", alignItems: "center", gap: 13, marginBottom: 25 },
  uploadIcon: { backgroundColor: "#EEF2FF", color: "#3730A3", fontSize: 12, fontWeight: "900", padding: 12, borderRadius: 10 },
  uploadTitle: { color: "#101828", fontWeight: "700", fontSize: 14 },
  uploadHint: { color: "#667085", fontSize: 11, marginTop: 4 },
  chevron: { color: "#667085", fontSize: 26 },
  label: { color: "#344054", fontWeight: "700", fontSize: 12, marginBottom: 8, marginTop: 5 },
  optionRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 15 },
  chip: { borderWidth: 1, borderColor: "#D0D5DD", backgroundColor: "#FFFFFF", borderRadius: 20, paddingVertical: 9, paddingHorizontal: 13 },
  chipActive: { backgroundColor: "#E0E7FF", borderColor: "#6366F1" },
  chipText: { color: "#475467", fontSize: 12, fontWeight: "600" },
  chipTextActive: { color: "#3730A3" },
  input: { backgroundColor: "#FFFFFF", borderWidth: 1, borderColor: "#D0D5DD", borderRadius: 12, padding: 13, color: "#101828", fontSize: 14, marginBottom: 14 },
  fieldRow: { flexDirection: "row", gap: 10 },
  fieldHalf: { flex: 1 },
  answerToggle: { backgroundColor: "#EEF2FF", borderRadius: 12, padding: 13, marginBottom: 14 },
  answerToggleText: { color: "#3730A3", fontSize: 12, fontWeight: "700" },
  multiline: { minHeight: 82, textAlignVertical: "top" },
  primaryButton: { backgroundColor: "#4F46E5", borderRadius: 14, padding: 16, alignItems: "center", marginTop: 7 },
  buttonDisabled: { opacity: 0.55 },
  primaryButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "800" },
  footnote: { color: "#98A2B3", fontSize: 10, textAlign: "center", marginTop: 10 },
  resultCard: { backgroundColor: "#FFFFFF", borderRadius: 18, padding: 16, marginTop: 26, borderWidth: 1, borderColor: "#E4E7EC" },
  resultHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  exportText: { color: "#4338CA", fontWeight: "800", fontSize: 12 },
  paperText: { color: "#344054", fontSize: 14, lineHeight: 23, marginTop: 10 },
  footer: { textAlign: "center", color: "#98A2B3", fontSize: 10, marginTop: 30 }
});
