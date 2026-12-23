"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { demoAccount } from "./demo-account";
import { loginSchema } from "./schema";
import {
  DEMO_SESSION_COOKIE,
  createDemoSessionValue,
} from "./session";
import type { LoginActionResult } from "./types";

export async function loginDemo(
  input: unknown,
): Promise<LoginActionResult> {
  const parsed = loginSchema.safeParse(input);

  if (!parsed.success) {
    return {
      ok: false,
      error: "Periksa kembali email dan password.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;

  if (
    email !== demoAccount.email ||
    password !== demoAccount.password
  ) {
    return {
      ok: false,
      error: "Email atau password demo tidak sesuai.",
    };
  }

  const cookieStore = await cookies();
  cookieStore.set(DEMO_SESSION_COOKIE, createDemoSessionValue(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  return { ok: true };
}

export async function logoutDemo(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(DEMO_SESSION_COOKIE);
  redirect("/login");
}
