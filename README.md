# TokenWise — LLM Cost Optimizer

TokenWise is a Next.js/TypeScript MVP for modelling LLM workloads and estimating cost optimization opportunities.

## Features
- Multiple workload rows and reload persistence via localStorage.
- Manual intake plus optional server-side OpenAI structured extraction.
- Deterministic cost engine with model substitution, prompt caching, batch eligibility and committed-capacity assumptions.
- Monthly and annual savings summary and per-workload breakdown.
- Share-link API demo and privacy-stripped public payload.
- Supabase schema starter, tests, CI workflow and product/engineering documents.

## Run locally
1. Install Node.js 20.9+ (Node 22 LTS recommended).
2. Copy `.env.example` to `.env.local`.
3. In PowerShell: `npm.cmd install`
4. `npm.cmd run dev`
5. Open http://localhost:3000

AI intake is optional. Add `OPENAI_API_KEY` to `.env.local`; the key is used only by the server route. Without it, manual entry still works.

## Important demo limitations
- The catalog in `src/lib/cost-engine.ts` is illustrative. Verify exact model names, rates, cached-input rates, batch discounts, regional pricing, and effective dates against the linked official pricing pages before any customer estimate.
- The report API uses an in-memory Map. Links are not durable and are lost on server restart. Connect Supabase using the included schema before deployment.
- Email capture currently accepts an email but does not send transactional email. Add Resend (or another provider), consent, unsubscribe handling and abuse controls before production.
- The 20% committed-capacity discount and caching/batch assumptions are simplified modelling assumptions, not universal provider terms.
- No customer interviews, performance tests or deployment outcomes are fabricated in this repository.

## Environment
See `.env.example`. Never commit `.env.local`, API keys, Supabase service role keys or email provider secrets.

## Verification
`npm run lint`, `npm test`, `npm run build`.

## Security checklist before public launch
- Add durable storage and owner/public access policies.
- Add per-IP and per-email rate limits, request size limits and abuse monitoring.
- Implement a hard daily LLM spend budget at the server/provider account level; app-side estimates alone are not a hard cap.
- Validate every LLM response with Zod; keep manual fallback.
- Remove personal data from public payloads and add report expiry/deletion.
- Configure transactional email, consent and unsubscribe flows.
