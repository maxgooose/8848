type AddResult = { stored: boolean; already?: boolean; count?: number };

const REST_URL =
  process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const REST_TOKEN =
  process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const KEY = "waitlist:emails";

/**
 * Persist a waitlist email. Uses Upstash Redis (via the Vercel Marketplace
 * integration) when configured; otherwise degrades gracefully so the page
 * still works before storage is wired up — the signup is logged rather than
 * silently dropped.
 */
export async function addEmail(email: string): Promise<AddResult> {
  if (!REST_URL || !REST_TOKEN) {
    console.log(`[waitlist] no store configured yet; received signup: ${email}`);
    return { stored: false };
  }

  // SADD returns 1 when newly added, 0 when the email was already present.
  const added = await redis(["SADD", KEY, email]);
  const count = await redis(["SCARD", KEY]);

  return {
    stored: true,
    already: added === 0,
    count: typeof count === "number" ? count : undefined,
  };
}

async function redis(command: (string | number)[]): Promise<unknown> {
  const res = await fetch(REST_URL as string, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${REST_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Upstash error ${res.status}: ${await res.text()}`);
  }

  const data = (await res.json()) as { result?: unknown; error?: string };
  if (data.error) throw new Error(`Upstash error: ${data.error}`);
  return data.result;
}
