
import Link from "next/link";

export default async function SharedReport({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main className="shell">
      <div className="nav">
        <div className="brand">
          token<span>wise</span>
        </div>
        <span className="pill">Shared report</span>
      </div>

      <section className="panel">
        <p className="eyebrow">TokenWise report</p>

        <h1 style={{ fontSize: 34 }}>Your shared report</h1>

        <p className="sub">Report ID: {id}</p>

        <p>
          This demo share page is a privacy-safe placeholder. The report API
          stores report data in memory for local demonstration; configure
          Supabase persistence before production deployment.
        </p>

        <Link className="btn" href="/">
          Create your own estimate
        </Link>
      </section>
    </main>
  );
}
