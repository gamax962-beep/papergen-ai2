# generate-paper Edge Function

This function creates school model papers from lesson PDFs with Google Gemini 2.5 Flash.

## Required Supabase secrets

- `GEMINI_API_KEY`: Google AI Studio API key.

Supabase provides `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions. The service-role key is used only server-side. Never expose it to the mobile app.

## Deploy

```bash
supabase secrets set GEMINI_API_KEY=YOUR_GEMINI_API_KEY
supabase functions deploy generate-paper
```

## Security and behavior

- JWT verification is enabled in `supabase/config.toml`.
- The function verifies the caller's Supabase user session.
- Request values and base64 PDF content are validated and bounded.
- A verified user may generate up to five successful papers per rolling hour.
- Generated papers are saved using server-side access; the verified user ID is taken from the JWT, not from client input.
- The database migration in `supabase/migrations` creates the history table and owner-only Row Level Security policies.
- Gemini credentials and service-role credentials never enter the mobile bundle.
