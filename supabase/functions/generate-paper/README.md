# generate-paper Edge Function

Deploy this function with Supabase CLI. Set the OpenAI API key as a server secret:
`supabase secrets set OPENAI_API_KEY=...`

The function accepts a base64 PDF, uploads it to OpenAI Files, and asks the Responses API to create a paper grounded in that PDF.
