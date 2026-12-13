import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
const corsHeaders = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS"};
function json(body: unknown, status=200) { return new Response(JSON.stringify(body), {status,headers:{...corsHeaders,"Content-Type":"application/json"}}); }
serve(async (req) => {
  if (req.method==="OPTIONS") return new Response("ok",{headers:corsHeaders});
  if (req.method!=="POST") return json({error:"Method not allowed"},405);
  const apiKey=Deno.env.get("GEMINI_API_KEY");
  if (!apiKey) return json({error:"Server is missing GEMINI_API_KEY. Add it to Supabase secrets and redeploy."},500);
  try {
    const body=await req.json();
    const {fileName,fileBase64,language,paperType,questionCount,difficulty,durationMinutes,totalMarks,includeAnswers,topic,instructions}=body ?? {};
    if (typeof fileBase64!=="string" || !fileBase64.length) return json({error:"A PDF file is required."},400);
    if (fileBase64.length>18_000_000) return json({error:"PDF is too large. Please use a smaller PDF (about 12 MB or less)."},413);
    const count=Math.max(1,Math.min(100,Number(questionCount)||20));
    const prompt=[
      "Create a high-quality school examination/model paper using ONLY the attached lesson PDF as the source of facts.",
      `Language: ${language||"Sinhala"}.`,`Question format: ${paperType||"Mixed"}.`,`Number of questions: ${count}.`,
      `Difficulty: ${difficulty||"Mixed"} (make the requested level clear in the question complexity).`,
      `Exam duration: ${Math.max(5,Math.min(300,Number(durationMinutes)||60))} minutes.`,
      `Total marks: ${Math.max(1,Math.min(500,Number(totalMarks)||100))}. Distribute marks across all questions so the sum equals the total.`,
      topic ? `Topic: ${String(topic).slice(0,500)}.` : "",
      instructions ? `Additional instructions: ${String(instructions).slice(0,1500)}.` : "",
      "Use clear numbering and student-friendly formatting. For MCQs, provide four options (A-D). Include marks where appropriate. Do not invent facts absent from the PDF. If the PDF is unreadable or lacks enough content, explain that rather than guessing.",
      includeAnswers === false ? "Do NOT include answers or a marking scheme in the output." : "After the question paper, add a clearly separated answer guide and concise marking scheme. Clearly label the answer section so the student can export or omit it separately in a later version.",
      "Start with the paper title, subject/topic if known, time allowed, total marks, and student name/date fields. Keep the question paper organized into clear sections. Do not claim this is an official examination."
    ].filter(Boolean).join("\n");
    const response=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",{
      method:"POST",headers:{"x-goog-api-key":apiKey,"Content-Type":"application/json"},
      body:JSON.stringify({contents:[{role:"user",parts:[{inline_data:{mime_type:"application/pdf",data:fileBase64}},{text:prompt}]}],generationConfig:{temperature:0.4,maxOutputTokens:8192}})
    });
    const result=await response.json();
    if (!response.ok) return json({error:result?.error?.message||"Gemini could not generate the paper."},response.status===429?429:502);
    const paper=(result.candidates?.[0]?.content?.parts||[]).map((part: {text?:string})=>part.text||"").join("\n").trim();
    if (!paper) return json({error:"The AI did not return a paper. Please try another PDF."},502);
    return json({paper,model:"gemini-2.5-flash",fileName:typeof fileName==="string"?fileName:"lesson.pdf"});
  } catch(error) { return json({error:error instanceof Error?error.message:"Unexpected server error."},500); }
});