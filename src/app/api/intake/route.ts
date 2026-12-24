
import { NextRequest, NextResponse } from "next/server";
import { intakeSchema } from "@/lib/schema";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const text = String(body.text ?? "").slice(0, 5000);

    if (!text.trim()) {
      return NextResponse.json(
        { error: "Please describe a workload." },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json(
        { error: "OPENAI_API_KEY is missing from .env.local." },
        { status: 503 }
      );
    }

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content:
                "Extract one LLM workload as JSON only. Fields: name, provider (OpenAI|Anthropic|Google), model, task (chat|classification|summarization|code|rag|agentic), quality (frontier|good|budget), requests, inputTokens, outputTokens, repeatedPrefix, batchShare. Numeric fields must be numbers. If unknown, use conservative defaults: requests 10000, inputTokens 1000, outputTokens 500, repeatedPrefix 0, batchShare 0. Never invent precise usage; mark assumptions in name.",
            },
            { role: "user", content: text },
          ],
        }),
      }
    );

    if (!response.ok) {
      const errorDetails = await response.text();

      console.error(
        "OpenAI API error:",
        response.status,
        errorDetails
      );

      return NextResponse.json(
        {
          error: "OpenAI request failed. Check the VS Code terminal for details.",
        },
        { status: 502 }
      );
    }

    const data = await response.json();

    const raw = JSON.parse(
      data.choices?.[0]?.message?.content || "{}"
    );

    const parsed = intakeSchema.safeParse(raw);

    if (!parsed.success) {
      console.error("AI validation error:", parsed.error.issues);

      return NextResponse.json(
        {
          error: "AI output failed validation. Please use manual entry.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      workload: parsed.data,
      needsReview: true,
    });
  } catch (error) {
    console.error("Intake route error:", error);

    return NextResponse.json(
      { error: "Invalid request. Please use manual entry." },
      { status: 400 }
    );
  }
}
