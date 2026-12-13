import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const apiKey = Deno.env.get("OPENAI_API_KEY");
  if (!apiKey) return json({ error: "Server is missing OPENAI_API_KEY." }, 500);

  try {
    const body = await req.json();
    const { fileName, fileBase64, language, paperType, questionCount, topic, instructions } = body;
    if (typeof fileBase64 !== "string" || !fileBase64.length) return json({ error: "A PDF file is required." }, 400);
    if (fileBase64.length > 18_000_000) return json({ error: "PDF is too large. Please use a smaller PDF (about 12 MB or less)." }, 413);

    const binary = Uint8Array.from(atob(fileBase64), c => c.charCodeAt(0));
    const pdf = new Blob([binary], { type: "application/pdf" });
    const form = new FormData();
    form.append("file", pdf, typeof fileName === "string" ? fileName : "lesson.pdf");
    form.append("purpose", "user_data");

    const upload = await fetch("https://api.openai.com/v1/files", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form
    });
    const uploadData = await upload.json();
    if (!upload.ok) return json({ error: uploadData.error?.message || "Could not upload the PDF for processing." }, 502);

    const prompt = [
      "Create a high-quality school examination/model paper using ONLY the attached lesson PDF as the source of facts.",
      `Language: ${language || "Sinhala"}.`,
      `Question format: ${paperType || "Mixed"}.`,
      `Number of questions: ${Math.max(1, Math.min(100, Number(questionCount) || 20))}.`,
      topic ? `Topic: ${topic}.` : "",
      instructions ? `Additional instructions: ${instructions}.` : "",
      "Use clear numbering and student-friendly formatting. For MCQs, provide four options (A-D). Include marks where appropriate. Do not invent facts absent from the PDF. If the PDF is unreadable or lacks enough content, explain that rather than guessing.",
      "At the end, add a clearly separated answer guide with concise answers. Do not claim this is an official examination."
    ].filter(Boolean).join("\n");

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        input: [{
          role: "user",
          content: [
            { type: "input_file", file_id: uploadData.id },
            { type: "input_text", text: prompt }
          ]
        }]
      })
    });
    const result = await response.json();
    if (!response.ok) return json({ error: result.error?.message || "AI paper generation failed." }, 502);

    const paper = (result.output || [])
      .flatMap((item: any) => item.content || [])
      .filter((part: any) => part.type === "output_text")
      .map((part: any) => part.text)
      .join("\n");
    if (!paper) return json({ error: "The AI did not return a paper. Please try another PDF." }, 502);

    // Best-effort cleanup of the temporary uploaded PDF.
    fetch(`https://api.openai.com/v1/files/${uploadData.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${apiKey}` }
    }).catch(() => undefined);

    return json({ paper });
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : "Unexpected server error." }, 500);
  }
});
