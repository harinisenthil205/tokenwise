import { z } from "zod";
export const intakeSchema = z.object({
  name:z.string().min(1).max(100).default("Imported workload"),
  provider:z.enum(["OpenAI","Anthropic","Google"]).default("OpenAI"),
  model:z.string().min(1).max(100).default("GPT-4.1 mini"),
  task:z.enum(["chat","classification","summarization","code","rag","agentic"]).default("chat"),
  quality:z.enum(["frontier","good","budget"]).default("good"),
  requests:z.number().int().min(1).max(1000000000),
  inputTokens:z.number().int().min(0).max(10000000),
  outputTokens:z.number().int().min(0).max(10000000),
  repeatedPrefix:z.number().min(0).max(100).default(0),
  batchShare:z.number().min(0).max(100).default(0)
});
