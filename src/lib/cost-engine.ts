
export type TaskType =
  | "chat"
  | "classification"
  | "summarization"
  | "code"
  | "rag"
  | "agentic";

export type Quality = "frontier" | "good" | "budget";

export type Workload = {
  id: string;
  name: string;
  provider: string;
  model: string;
  task: TaskType;
  quality: Quality;
  requests: number;
  inputTokens: number;
  outputTokens: number;
  repeatedPrefix: number;
  batchShare: number;
  committedCapacity?: boolean;
};

export type ModelPrice = {
  provider: string;
  model: string;
  input: number;
  output: number;
  tier: "frontier" | "balanced" | "budget";
  tasks: TaskType[];
  url: string;
};

export const CATALOG: ModelPrice[] = [
  {
    provider: "OpenAI",
    model: "GPT-4.1",
    input: 2,
    output: 8,
    tier: "frontier",
    tasks: ["chat", "code", "rag", "agentic"],
    url: "https://openai.com/api/pricing/",
  },
  {
    provider: "OpenAI",
    model: "GPT-4.1 mini",
    input: 0.4,
    output: 1.6,
    tier: "balanced",
    tasks: ["chat", "classification", "summarization", "code", "rag"],
    url: "https://openai.com/api/pricing/",
  },
  {
    provider: "OpenAI",
    model: "GPT-4.1 nano",
    input: 0.1,
    output: 0.4,
    tier: "budget",
    tasks: ["classification", "summarization", "chat"],
    url: "https://openai.com/api/pricing/",
  },
  {
    provider: "Anthropic",
    model: "Claude Sonnet",
    input: 3,
    output: 15,
    tier: "frontier",
    tasks: ["chat", "code", "rag", "agentic"],
    url: "https://www.anthropic.com/pricing#api",
  },
  {
    provider: "Anthropic",
    model: "Claude Haiku",
    input: 0.8,
    output: 4,
    tier: "balanced",
    tasks: ["chat", "classification", "summarization", "rag"],
    url: "https://www.anthropic.com/pricing#api",
  },
  {
    provider: "Google",
    model: "Gemini Flash",
    input: 0.1,
    output: 0.4,
    tier: "budget",
    tasks: ["chat", "classification", "summarization", "rag"],
    url: "https://ai.google.dev/gemini-api/docs/pricing",
  },
];

const qualityRank: Record<Quality, number> = {
  frontier: 0,
  good: 1,
  budget: 2,
};

const modelTierRank: Record<ModelPrice["tier"], number> = {
  frontier: 0,
  balanced: 1,
  budget: 2,
};

const clampPercent = (value: number) =>
  Math.max(0, Math.min(100, Number(value) || 0));

export function priceFor(provider: string, model: string) {
  return (
    CATALOG.find(
      (p) => p.provider === provider && p.model === model
    ) ?? CATALOG[0]
  );
}

export function rawCost(
  w: Workload,
  p = priceFor(w.provider, w.model)
) {
  const requests = Math.max(0, w.requests);
  const inputTokens = Math.max(0, w.inputTokens);
  const outputTokens = Math.max(0, w.outputTokens);

  const inputCost =
    (requests * inputTokens * p.input) / 1_000_000;

  const outputCost =
    (requests * outputTokens * p.output) / 1_000_000;

  return inputCost + outputCost;
}

export function optimize(w: Workload) {
  const currentPrice = priceFor(w.provider, w.model);
  const current = rawCost(w, currentPrice);

  // Find models suitable for the task and requested quality.
  const allowed = CATALOG.filter(
    (p) =>
      p.tasks.includes(w.task) &&
      modelTierRank[p.tier] <= qualityRank[w.quality]
  );

  // Compare actual workload costs, not just input + output rates.
  const candidates = [...allowed].sort(
    (a, b) => rawCost(w, a) - rawCost(w, b)
  );

  const bestCandidate = candidates[0] ?? currentPrice;

  // Keep the existing model if the alternative costs more.
  const recommendation =
    rawCost(w, bestCandidate) <= current
      ? bestCandidate
      : currentPrice;

  // Step 1: Model savings.
  const afterModel = Math.min(
    current,
    rawCost(w, recommendation)
  );

  const modelSavings = current - afterModel;

  // Step 2: Prompt caching savings.
  const repeatedShare =
    clampPercent(w.repeatedPrefix) / 100;

  const recommendedInputCost =
    (Math.max(0, w.requests) *
      Math.max(0, w.inputTokens) *
      recommendation.input) /
    1_000_000;

  const cacheSavings =
    recommendedInputCost * repeatedShare * 0.9;

  const afterCache = Math.max(
    0,
    afterModel - cacheSavings
  );

  // Step 3: Batch processing savings.
  const batchShare =
    clampPercent(w.batchShare) / 100;

  const batchSavings =
    afterCache * batchShare * 0.5;

  const afterBatch = Math.max(
    0,
    afterCache - batchSavings
  );

  // Step 4: Committed capacity savings.
  const committedSavings = w.committedCapacity
    ? afterBatch * 0.2
    : 0;

  const optimized = Math.max(
    0,
    afterBatch - committedSavings
  );

  const savings = Math.max(
    0,
    current - optimized
  );

  return {
    current,
    optimized,
    savings,
    annualSavings: savings * 12,
    recommendation,
    leverSavings: [
      { name: "Model choice", value: modelSavings },
      { name: "Prompt caching", value: cacheSavings },
      { name: "Batch processing", value: batchSavings },
      { name: "Committed capacity", value: committedSavings },
    ],
  };
}

export function estimateAll(workloads: Workload[]) {
  const lines = workloads.map((w) => ({
    workload: w,
    ...optimize(w),
  }));

  return {
    lines,
    current: lines.reduce((s, l) => s + l.current, 0),
    optimized: lines.reduce((s, l) => s + l.optimized, 0),
    savings: lines.reduce((s, l) => s + l.savings, 0),
    annualSavings: lines.reduce(
      (s, l) => s + l.annualSavings,
      0
    ),
  };
}
