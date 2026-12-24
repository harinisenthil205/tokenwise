# LLM Prompts

## Workload extraction system prompt
```text
Extract one LLM workload as JSON only. Fields: name, provider (OpenAI|Anthropic|Google), model, task (chat|classification|summarization|code|rag|agentic), quality (frontier|good|budget), requests, inputTokens, outputTokens, repeatedPrefix, batchShare. Numeric fields must be numbers. If unknown, use conservative defaults: requests 10000, inputTokens 1000, outputTokens 500, repeatedPrefix 0, batchShare 0. Never invent precise usage; mark assumptions in name.
```

## User prompt
```text
Convert this plain-English workload description into the requested JSON schema. Use only facts explicitly stated; for missing numeric values use the stated defaults and make assumptions visible for review:
{{USER_DESCRIPTION}}
```

## Guardrails
- Limit input to 5,000 characters.
- Use server-side API key only.
- Temperature zero and JSON response mode.
- Validate response with Zod.
- Treat all extracted fields as untrusted; user reviews before calculation.
- Do not ask the LLM to calculate cost or recommend savings. Those operations are deterministic.
