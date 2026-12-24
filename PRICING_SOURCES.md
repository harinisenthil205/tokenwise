# Pricing Sources

The application links estimates to official provider pricing pages. Pricing changes frequently; check each page on the date you submit or share an estimate.

| Provider | Official source | Data to verify |
|---|---|---|
| OpenAI | https://openai.com/api/pricing/ | Exact model IDs, input/output, cached input, batch eligibility and effective date |
| Anthropic | https://www.anthropic.com/pricing#api | Exact model IDs, input/output, prompt caching and batch terms |
| Google Gemini | https://ai.google.dev/gemini-api/docs/pricing | Model IDs, tier/region, input/output, cached content and batch terms |

The app's central catalog in `src/lib/cost-engine.ts` is illustrative, not a live pricing feed. Replace all rates with verified values before presenting estimates as commercial quotes. Record date checked, currency, region, modality, context tier and source URL for each row.
