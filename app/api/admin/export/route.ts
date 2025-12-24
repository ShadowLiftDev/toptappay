import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/requireAdmin";
import { getAdminSummary, listReferrers, listReferrals } from "@/lib/data/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const revalidate = 0;

type ExportType = "summary" | "referrers" | "referrals";
type ExportFormat = "json" | "csv" | "pdf";

function toCsv(rows: Record<string, any>[]) {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const escape = (v: any) => {
    const s = v == null ? "" : String(v);
    const needs = /[",\n]/.test(s);
    const out = s.replace(/"/g, '""');
    return needs ? `"${out}"` : out;
  };
  const lines = [
    headers.join(","),
    ...rows.map((r) => headers.map((h) => escape(r[h])).join(",")),
  ];
  return lines.join("\n");
}

async function tryBuildPdf(title: string, rows: Record<string, any>[]) {
  // Optional dependency: npm i pdf-lib
  let PDFDocument: any, StandardFonts: any;
  try {
    ({ PDFDocument, StandardFonts } = await import("pdf-lib"));
  } catch {
    return null;
  }

  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]); // Letter
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  let y = 760;
  page.drawText(title, { x: 40, y, size: 16, font: fontBold });
  y -= 24;

  const headers = rows[0] ? Object.keys(rows[0]) : [];
  const maxCols = Math.min(headers.length, 6); // keep it readable
  const usedHeaders = headers.slice(0, maxCols);

  page.drawText(usedHeaders.join(" | "), { x: 40, y, size: 10, font: fontBold });
  y -= 16;

  const maxRows = 45;
  for (const r of rows.slice(0, maxRows)) {
    const line = usedHeaders
      .map((h) => {
        const v = r[h];
        const s = v == null ? "" : String(v);
        return s.length > 18 ? s.slice(0, 18) + "…" : s;
      })
      .join(" | ");

    page.drawText(line, { x: 40, y, size: 9, font });
    y -= 12;
    if (y < 40) break;
  }

  const bytes = await doc.save();
  return Buffer.from(bytes);
}

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);

    const { searchParams } = new URL(req.url);
    const type = (searchParams.get("type") || "summary") as ExportType;
    const format = (searchParams.get("format") || "json") as ExportFormat;

    if (!["summary", "referrers", "referrals"].includes(type)) {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }
    if (!["json", "csv", "pdf"].includes(format)) {
      return NextResponse.json({ error: "Invalid format" }, { status: 400 });
    }

    // Gather data
    let payload: any = null;
    if (type === "summary") payload = await getAdminSummary();
    if (type === "referrers") payload = { referrers: await listReferrers(500) };
    if (type === "referrals") payload = { referrals: await listReferrals({ limit: 1000 }) };

    // JSON
    if (format === "json") {
      return NextResponse.json(payload, {
        status: 200,
        headers: {
          "cache-control": "no-store",
          "content-disposition": `attachment; filename="${type}.json"`,
        },
      });
    }

    // CSV
    if (format === "csv") {
      const rows =
        type === "summary"
          ? [payload?.totals ?? {}]
          : type === "referrers"
          ? (payload?.referrers ?? [])
          : (payload?.referrals ?? []);

      const csv = toCsv(rows);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "content-type": "text/csv; charset=utf-8",
          "cache-control": "no-store",
          "content-disposition": `attachment; filename="${type}.csv"`,
        },
      });
    }

    // PDF (optional)
    const rows =
      type === "summary"
        ? [payload?.totals ?? {}]
        : type === "referrers"
        ? (payload?.referrers ?? [])
        : (payload?.referrals ?? []);

    const pdf = await tryBuildPdf(`TopTapPay Export — ${type}`, rows);
    if (!pdf) {
      return NextResponse.json(
        { error: "PDF export requires installing pdf-lib (npm i pdf-lib)." },
        { status: 501 },
      );
    }

    return new NextResponse(pdf, {
      status: 200,
      headers: {
        "content-type": "application/pdf",
        "cache-control": "no-store",
        "content-disposition": `attachment; filename="${type}.pdf"`,
      },
    });
  } catch (e: any) {
    console.error("admin/export GET error:", e);
    return NextResponse.json({ error: e?.message || "Error" }, { status: 500 });
  }
}