import { NextRequest, NextResponse } from "next/server";
import { addEmail } from "@/lib/waitlist";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request." },
      { status: 400 },
    );
  }

  const raw = (body as { email?: unknown })?.email;
  const email = String(raw ?? "").trim().toLowerCase();

  if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email." },
      { status: 400 },
    );
  }

  try {
    const result = await addEmail(email);
    return NextResponse.json({
      ok: true,
      already: result.already ?? false,
      count: result.count,
    });
  } catch (err) {
    console.error("[waitlist] store error", err);
    return NextResponse.json(
      { ok: false, error: "Could not save right now — please try again shortly." },
      { status: 500 },
    );
  }
}
