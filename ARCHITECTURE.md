# Architecture

## System overview
Browser (Next.js client) → manual workload state/localStorage → deterministic TypeScript cost engine → results UI.
Optional plain-English intake → `/api/intake` server route → OpenAI Chat Completions JSON response → Zod schema validation → user review in workload form.
Share action → `/api/reports` → privacy-stripped payload → demo in-memory store → share URL. Replace the demo store with Supabase before production.

## Technology decisions
- Next.js App Router + React + TypeScript: one codebase for UI and server routes, typed domain model.
- Tailwind CSS v4 import plus small custom CSS: responsive, low-dependency interface.
- Zod: runtime validation at the untrusted LLM boundary.
- Recharts is included for future chart expansion; MVP savings bars are native CSS to keep rendering lightweight.
- Supabase is the recommended durable store; schema starter is in `supabase/schema.sql`.
- Resend is a recommended transactional email provider, not yet wired in this demo.
- Vercel is a natural deployment target for Next.js; configure secrets as environment variables.

## Cost engine order and double-counting
1. Calculate baseline using selected model's input/output token list rates.
2. Apply a single model substitution to the workload.
3. Apply cache savings only to the configured repeated-prefix share of remaining input cost.
4. Apply batch savings only to the configured batch-eligible share of remaining workload cost.
5. Apply the assumed 20% committed-capacity reduction to residual spend.
Each lever applies to the residual after prior levers, rather than adding independent percentages to the original baseline. These are simplified assumptions and should be replaced with provider-specific eligible token/discount rules.

## Privacy and trust
Email and company fields are excluded from the public report payload. The demo does not persist reports durably. Production requires server-side authorization, expiry, deletion, access logs and database row-level security.
