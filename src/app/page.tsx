
"use client";

import { useEffect, useMemo, useState } from "react";
import { estimateAll, type Workload, CATALOG } from "@/lib/cost-engine";

const makeId = () =>
  `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const blank = (): Workload => ({
  id: makeId(),
  name: "Customer support assistant",
  provider: "OpenAI",
  model: "GPT-4.1",
  task: "chat",
  quality: "good",
  requests: 100000,
  inputTokens: 1200,
  outputTokens: 350,
  repeatedPrefix: 30,
  batchShare: 20,
});

const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(n);

export default function Home() {
  const [items, setItems] = useState<Workload[]>([]);
  const [description, setDescription] = useState("");
  const [email, setEmail] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  
  // Load saved workloads when the page opens
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = localStorage.getItem("tokenwise-workloads");

        if (saved) {
          const parsed = JSON.parse(saved);

          if (Array.isArray(parsed) && parsed.length > 0) {
            setItems(parsed);
          } else {
            setItems([blank()]);
          }
        } else {
          setItems([blank()]);
        }
      } catch {
        setItems([blank()]);
      } finally {
        setHydrated(true);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);


  // Save workloads only after initial loading is complete
  useEffect(() => {
    if (hydrated) {
      localStorage.setItem(
        "tokenwise-workloads",
        JSON.stringify(items)
      );
    }
  }, [items, hydrated]);

  const result = useMemo(
    () => estimateAll(items),
    [items]
  );

  function update(
    id: string,
    key: keyof Workload,
    value: string | number
  ) {
    setItems((old) =>
      old.map((w) =>
        w.id === id ? { ...w, [key]: value } : w
      )
    );
  }

  function add() {
    setItems((old) => [...old, blank()]);
  }

  
async function intake() {
  setBusy(true);
  setAiMessage("");

  try {
    const r = await fetch("/api/intake", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text: description }),
    });

    const d = await r.json();

    if (!r.ok) {
      if (r.status === 502 || r.status === 429) {
        setAiMessage(
          "AI intake is temporarily unavailable because API credits are not configured. Please use Add workload to enter your workload manually."
        );
        return;
      }

      throw new Error(d.error || "Intake failed");
    }

    setItems((old) => [
      ...old,
      { ...d.workload, id: makeId() },
    ]);

    setAiMessage(
      "Workload extracted successfully. Please review all inferred values."
    );
  } catch {
    setAiMessage(
      "AI intake is unavailable. Please use Add workload to enter your details manually."
    );
  } finally {
    setBusy(false);
  }
}

  async function save() {
    setBusy(true);
    setAiMessage("");
    setShareUrl("");

    try {
      const r = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          workloads: items,
          summary: {
            current: result.current,
            optimized: result.optimized,
            savings: result.savings,
          },
        }),
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || "Could not create report");
      }

      setShareUrl(d.url);
    } catch (e) {
      setAiMessage((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (!hydrated) {
    return (
      <main className="shell">
        <p>Loading your saved workloads...</p>
      </main>
    );
  }

  return (
    <main className="shell">
      <nav className="nav">
        <div className="brand">
          token<span>wise</span>
        </div>
        <div className="pill">LLM cost intelligence · MVP</div>
      </nav>

      <section className="hero">
        <div>
          <div className="eyebrow">Spend smarter. Ship more.</div>
          <h1>
            Make every AI token
            <br />
            work harder.
          </h1>
          <p>
            Model your LLM workloads, estimate monthly spend,
            and see where model choice, caching, batching and
            capacity commitments can reduce cost.
          </p>
        </div>

        <div className="hero-card">
          <small>Illustrative estimated monthly savings</small>
          <strong>{money(result.savings)}</strong>
          <p>
            Potential savings based on the assumptions and
            illustrative price catalog below. Validate prices
            and quality before switching production traffic.
          </p>
        </div>
      </section>

      <div className="layout">
        <section className="panel">
          <h2>1. Describe your workload</h2>
          <p className="sub">
            Enter details manually, or use AI intake to extract
            a draft from plain English. Always review inferred
            values.
          </p>

          <div className="field">
            <label>PLAIN-ENGLISH INTAKE</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Example: We handle 100k support chats per month. Each uses about 1,200 input and 350 output tokens. Around 30% of the prompt is repeated..."
            />
          </div>

          <div className="actions">
            <button
              className="btn secondary"
              disabled={busy || !description.trim()}
              onClick={intake}
            >
              {busy ? "Working..." : "Extract with AI"}
            </button>

            <button
              className="btn secondary"
              onClick={add}
            >
              + Add workload
            </button>
          </div>

          {aiMessage && (
            <p className="muted" style={{ marginTop: 10 }}>
              {aiMessage}
            </p>
          )}

          {items.map((w, i) => (
            <div className="line-item" key={w.id}>
              <div className="line-head">
                <span>
                  Workload {i + 1}: {w.name}
                </span>

                <button
                  className="muted"
                  onClick={() =>
                    setItems((old) =>
                      old.filter((x) => x.id !== w.id)
                    )
                  }
                >
                  Remove
                </button>
              </div>

              <div className="field">
                <label>WORKLOAD NAME</label>
                <input
                  value={w.name}
                  onChange={(e) =>
                    update(w.id, "name", e.target.value)
                  }
                />
              </div>

              <div className="field-grid">
                <div className="field">
                  <label>PROVIDER</label>
                  <select
                    value={w.provider}
                    onChange={(e) =>
                      update(w.id, "provider", e.target.value)
                    }
                  >
                    {["OpenAI", "Anthropic", "Google"].map(
                      (x) => (
                        <option key={x}>{x}</option>
                      )
                    )}
                  </select>
                </div>

                <div className="field">
                  <label>MODEL</label>
                  <select
                    value={w.model}
                    onChange={(e) =>
                      update(w.id, "model", e.target.value)
                    }
                  >
                    {CATALOG.filter(
                      (x) => x.provider === w.provider
                    ).map((x) => (
                      <option key={x.model}>
                        {x.model}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>TASK TYPE</label>
                  <select
                    value={w.task}
                    onChange={(e) =>
                      update(w.id, "task", e.target.value)
                    }
                  >
                    {[
                      ["chat", "Chat"],
                      [
                        "classification",
                        "Classification / extraction",
                      ],
                      ["summarization", "Summarisation"],
                      ["code", "Code generation"],
                      ["rag", "RAG / Q&A"],
                      ["agentic", "Agentic / multi-step"],
                    ].map(([v, l]) => (
                      <option value={v} key={v}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label>QUALITY REQUIREMENT</label>
                  <select
                    value={w.quality}
                    onChange={(e) =>
                      update(w.id, "quality", e.target.value)
                    }
                  >
                    <option value="frontier">Frontier</option>
                    <option value="good">Good enough</option>
                    <option value="budget">
                      Cheapest that works
                    </option>
                  </select>
                </div>

                {(
                  [
                    ["requests", "Requests / month"],
                    ["inputTokens", "Input tokens / request"],
                    ["outputTokens", "Output tokens / request"],
                    ["repeatedPrefix", "Repeated prefix share (%)"],
                    ["batchShare", "Batch-eligible share (%)"],
                  ] as [keyof Workload, string][]
                ).map(([key, label]) => (
                  <div className="field" key={key}>
                    <label>{label.toUpperCase()}</label>
                    <input
                      type="number"
                      min="0"
                      value={w[key] as number}
                      onChange={(e) =>
                        update(
                          w.id,
                          key,
                          Number(e.target.value)
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section className="panel">
          <h2>2. Optimization estimate</h2>
          <p className="sub">
            Monthly USD estimate across all entered workloads.
          </p>

          <div className="metrics">
            <div className="metric">
              <span>CURRENT SPEND</span>
              <strong>{money(result.current)}</strong>
            </div>

            <div className="metric">
              <span>OPTIMIZED SPEND</span>
              <strong>{money(result.optimized)}</strong>
            </div>

            <div className="metric">
              <span>ANNUAL SAVINGS</span>
              <strong className="good">
                {money(result.annualSavings)}
              </strong>
            </div>
          </div>

          <div className="success">
            <strong>
              {money(result.savings)} estimated monthly savings
            </strong>
            <br />
            Potential reduction:{" "}
            {result.current
              ? Math.round(
                  (result.savings / result.current) * 100
                )
              : 0}
            %
          </div>

          {result.lines.map((line) => (
            <div
              className="line-item"
              key={line.workload.id}
            >
              <div className="line-head">
                <span>{line.workload.name}</span>
                <span>{money(line.savings)} saved</span>
              </div>

              <p className="muted">
                Current {line.workload.provider}{" "}
                {line.workload.model}: {money(line.current)}
                {" → "}
                suggested {line.recommendation.provider}{" "}
                {line.recommendation.model}:{" "}
                {money(line.optimized)}
              </p>

              <div className="bar">
                <span
                  style={{
                    width: `${
                      line.current
                        ? Math.min(
                            100,
                            (line.savings / line.current) * 100
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>

              <p className="muted">
                Price source:{" "}
                <a
                  href={line.recommendation.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  official provider pricing
                </a>
                . Verify current rates and model availability.
              </p>
            </div>
          ))}

          <h3 style={{ fontSize: 15, marginTop: 18 }}>
            Savings by lever
          </h3>

          {result.lines
            .flatMap((l) => l.leverSavings)
            .reduce((acc, x) => {
              const found = acc.find(
                (y) => y.name === x.name
              );

              if (found) {
                found.value += x.value;
              } else {
                acc.push({ ...x });
              }

              return acc;
            }, [] as { name: string; value: number }[])
            .map((x) => (
              <div
                key={x.name}
                className="line-head"
                style={{
                  padding: "8px 0",
                  borderBottom: "1px solid var(--line)",
                }}
              >
                <span>{x.name}</span>
                <strong>{money(x.value)}</strong>
              </div>
            ))}

          <div className="notice" style={{ marginTop: 16 }}>
            Model substitutions are screened by task and
            requested quality tier, but this is a cost
            estimate—not a quality guarantee. Run representative
            evaluations before routing production traffic.
            Lever assumptions are simplified and must be
            calibrated against provider-specific terms.
          </div>

          <div style={{ marginTop: 20 }}>
            <h3 style={{ fontSize: 15 }}>
              Save and share report
            </h3>

            <div className="field">
              <label>EMAIL (OPTIONAL IN THIS DEMO)</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </div>

            <button
              className="btn"
              disabled={busy || items.length === 0}
              onClick={save}
            >
              {busy ? "Creating..." : "Create share link"}
            </button>

            {shareUrl && (
              <p className="success" style={{ marginTop: 10 }}>
                Share link:{" "}
                <a href={shareUrl}>{shareUrl}</a>
              </p>
            )}
          </div>
        </section>
      </div>

      <footer className="footer">
        <span>TokenWise · LLM Cost Optimizer</span>
        <span>
          Illustrative pricing · USD · Review assumptions
          before production use
        </span>
      </footer>
    </main>
  );
}
