import type { LoginInput } from "./schema";

export type DemoUser = {
  name: string;
  email: string;
};

export type DemoSession = {
  user: DemoUser;
};

export type LoginActionResult =
  | { ok: true }
  | {
      ok: false;
      error: string;
      fieldErrors?: Partial<Record<keyof LoginInput, string[]>>;
    };
