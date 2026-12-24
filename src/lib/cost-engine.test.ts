
import { describe, expect, it } from "vitest";
import {
  estimateAll,
  optimize,
  rawCost,
  type Workload,
} from "./cost-engine";

const base: Workload = {
  id: "test-1",
  name: "Customer support assistant",
  provider: "OpenAI",
  model: "GPT-4.1",
  task: "chat",
  quality: "good",
  requests: 100_000,
  inputTokens: 1_000,
  outputTokens: 500,
  repeatedPrefix: 0,
  batchShare: 0,
  committedCapacity: false,
};

describe("Cost engine", () => {
  it("calculates current raw cost correctly", () => {
    expect(rawCost(base)).toBeCloseTo(600, 2);
  });

  it("never produces negative optimized cost", () => {
    const result = optimize(base);
    expect(result.optimized).toBeGreaterThanOrEqual(0);
  });

  it("calculates annual savings as monthly savings multiplied by 12", () => {
    const result = optimize(base);
    expect(result.annualSavings).toBeCloseTo(result.savings * 12, 2);
  });

  it("keeps frontier quality workloads on frontier-tier models", () => {
    const workload: Workload = {
      ...base,
      quality: "frontier",
    };

    const result = optimize(workload);

    expect(result.recommendation.tier).toBe("frontier");
  });

  it("does not recommend an optimized cost higher than current cost", () => {
    const result = optimize(base);

    expect(result.optimized).toBeLessThanOrEqual(result.current);
  });

  it("downgrades a good-quality workload to a cheaper suitable model", () => {
    const result = optimize(base);

    expect(result.recommendation.model).toBe("GPT-4.1 mini");
    expect(result.current).toBeCloseTo(600, 2);
    expect(result.optimized).toBeCloseTo(120, 2);
    expect(result.savings).toBeCloseTo(480, 2);
  });

  it("calculates prompt caching savings correctly", () => {
    const workload: Workload = {
      ...base,
      repeatedPrefix: 50,
    };

    const result = optimize(workload);
    const cacheSaving = result.leverSavings.find(
      (lever) => lever.name === "Prompt caching"
    );

    expect(cacheSaving?.value).toBeCloseTo(18, 2);
  });

  it("calculates batch processing savings correctly", () => {
    const workload: Workload = {
      ...base,
      batchShare: 20,
    };

    const result = optimize(workload);
    const batchSaving = result.leverSavings.find(
      (lever) => lever.name === "Batch processing"
    );

    expect(batchSaving?.value).toBeCloseTo(12, 2);
  });

  it("applies 20 percent committed capacity savings", () => {
    const workload: Workload = {
      ...base,
      committedCapacity: true,
    };

    const result = optimize(workload);
    const capacitySaving = result.leverSavings.find(
      (lever) => lever.name === "Committed capacity"
    );

    expect(capacitySaving?.value).toBeCloseTo(24, 2);
  });

  it("does not double-count savings across optimization levers", () => {
    const workload: Workload = {
      ...base,
      repeatedPrefix: 50,
      batchShare: 20,
      committedCapacity: true,
    };

    const result = optimize(workload);

    const totalLeverSavings = result.leverSavings.reduce(
      (total, lever) => total + lever.value,
      0
    );

    expect(result.savings).toBeCloseTo(totalLeverSavings, 2);
    expect(result.optimized).toBeCloseTo(
      result.current - totalLeverSavings,
      2
    );
  });

  it("aggregates multiple workloads correctly", () => {
    const secondWorkload: Workload = {
      ...base,
      id: "test-2",
      name: "Document summarization",
    };

    const result = estimateAll([base, secondWorkload]);

    expect(result.lines).toHaveLength(2);
    expect(result.current).toBeCloseTo(1200, 2);
    expect(result.optimized).toBeCloseTo(
      result.lines.reduce((total, line) => total + line.optimized, 0),
      2
    );
  });

  it("returns zero cost when there are zero requests", () => {
    const workload: Workload = {
      ...base,
      requests: 0,
    };

    const result = optimize(workload);

    expect(result.current).toBe(0);
    expect(result.optimized).toBe(0);
    expect(result.savings).toBe(0);
  });

  it("does not allow negative request counts to create negative costs", () => {
    const workload: Workload = {
      ...base,
      requests: -100,
    };

    expect(rawCost(workload)).toBe(0);
  });

  it("limits repeated-prefix and batch percentages to 100", () => {
    const normal: Workload = {
      ...base,
      repeatedPrefix: 100,
      batchShare: 100,
    };

    const excessive: Workload = {
      ...base,
      repeatedPrefix: 150,
      batchShare: 150,
    };

    const normalResult = optimize(normal);
    const excessiveResult = optimize(excessive);

    expect(excessiveResult.optimized).toBeCloseTo(
      normalResult.optimized,
      2
    );
  });
});
