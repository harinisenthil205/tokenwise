# Model Tiers

This is an initial task-fit framework, not a universal quality ranking.

| Task | Frontier candidate | Balanced candidate | Budget candidate |
|---|---|---|---|
| Chat | GPT-4.1 / Claude Sonnet | GPT-4.1 mini / Claude Haiku | GPT-4.1 nano / Gemini Flash |
| Classification/extraction | GPT-4.1 | GPT-4.1 mini / Claude Haiku | GPT-4.1 nano / Gemini Flash |
| Summarisation | GPT-4.1 / Claude Sonnet | GPT-4.1 mini / Claude Haiku | GPT-4.1 nano / Gemini Flash |
| Code generation | GPT-4.1 / Claude Sonnet | GPT-4.1 mini | Evaluate budget model on task suite |
| RAG/Q&A | GPT-4.1 / Claude Sonnet | GPT-4.1 mini / Claude Haiku | Gemini Flash |
| Agentic/multi-step | GPT-4.1 / Claude Sonnet | Evaluate tool-use reliability | Not recommended without evals |

Validate task-specific quality using representative prompts, human review, latency, refusal behaviour, tool-call accuracy and structured-output validity. Do not downgrade solely on price.
