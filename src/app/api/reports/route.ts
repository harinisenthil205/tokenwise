
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";

const reports = new Map<string, unknown>();

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    if (JSON.stringify(body).length > 100000) {
      return NextResponse.json(
        { error: "Report too large" },
        { status: 413 }
      );
    }

    const id = randomUUID().replaceAll("-", "").slice(0, 16);

    // Remove private information from the publicly shared report.
    const { email, _company, ...publicReport } = body;

    void email;
    void _company;

    // Demo memory store only. Configure Supabase for production.
    reports.set(id, publicReport);

    return NextResponse.json({
      id,
      url: `${process.env.NEXT_PUBLIC_APP_URL || req.nextUrl.origin}/report/${id}`,
    });
  } catch {
    return NextResponse.json(
      { error: "Could not save report" },
      { status: 400 }
    );
  }
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");

  if (!id || !reports.has(id)) {
    return NextResponse.json(
      { error: "Report not found. Demo reports reset when the server restarts." },
      { status: 404 }
    );
  }

  return NextResponse.json({ report: reports.get(id) });
}
