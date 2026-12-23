import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { demoAccount } from "./demo-account";
import type { DemoSession } from "./types";

export const DEMO_SESSION_COOKIE = "rasional_demo_session";

const SESSION_LIFETIME_MS = 60 * 60 * 8 * 1000;

function getDemoSessionSecret(): string {
  const secret = process.env.DEMO_SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "DEMO_SESSION_SECRET wajib dikonfigurasi untuk deployment produksi.",
    );
  }
  return "rasional-demo-development-secret";
}

function signPayload(payload: string): string {
  return createHmac("sha256", getDemoSessionSecret())
    .update(payload)
    .digest("base64url");
}

export function createDemoSessionValue(): string {
  const payload = Buffer.from(
    JSON.stringify({
      user: demoAccount.email,
      expiresAt: Date.now() + SESSION_LIFETIME_MS,
    }),
  ).toString("base64url");
  return `${payload}.${signPayload(payload)}`;
}

function verifyDemoSessionValue(value: string): boolean {
  const [payload, signature] = value.split(".");
  if (!payload || !signature) return false;

  const expectedSignature = signPayload(payload);
  const signatureBuffer = Buffer.from(signature, "base64url");
  const expectedBuffer = Buffer.from(expectedSignature, "base64url");
  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return false;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { user?: string; expiresAt?: number };
    return (
      parsed.user === demoAccount.email &&
      typeof parsed.expiresAt === "number" &&
      parsed.expiresAt > Date.now()
    );
  } catch {
    return false;
  }
}

export async function getDemoSession(): Promise<DemoSession | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get(DEMO_SESSION_COOKIE);

  if (!session || !verifyDemoSessionValue(session.value)) {
    return null;
  }

  return {
    user: {
      name: demoAccount.user.name,
      email: demoAccount.user.email,
    },
  };
}
