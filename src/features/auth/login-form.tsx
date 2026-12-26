"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, LoaderCircle, LogIn } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginDemo } from "./actions";
import { loginSchema, type LoginInput } from "./schema";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: LoginInput) {
    setServerError(null);
    let result;
    try {
      result = await loginDemo(values);
    } catch {
      setServerError(
        "Login demo belum dapat diproses. Silakan muat ulang halaman dan coba lagi.",
      );
      return;
    }

    if (!result.ok) {
      if (result.fieldErrors?.email?.[0]) {
        setError("email", { message: result.fieldErrors.email[0] });
      }
      if (result.fieldErrors?.password?.[0]) {
        setError("password", {
          message: result.fieldErrors.password[0],
        });
      }
      setServerError(result.error);
      return;
    }

    window.location.replace("/dashboard");
  }

  return (
    <form
      className="mt-8 space-y-5"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
    >
      <div className="space-y-2">
        <Label htmlFor="email" className="text-ink">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="demo@rasional.id"
          aria-invalid={Boolean(errors.email)}
          className="h-12 rounded-xl border-line bg-card px-4 text-base text-ink shadow-sm focus-visible:ring-brand/30"
          {...register("email")}
        />
        {errors.email ? (
          <p className="text-sm text-destructive">{errors.email.message}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-ink">
          Password
        </Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="Masukkan password"
            aria-invalid={Boolean(errors.password)}
            className="h-12 rounded-xl border-line bg-card px-4 pr-12 text-base text-ink shadow-sm focus-visible:ring-brand/30"
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((current) => !current)}
            className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-brand-soft hover:text-brand"
            aria-label={
              showPassword ? "Sembunyikan password" : "Tampilkan password"
            }
          >
            {showPassword ? (
              <EyeOff aria-hidden="true" className="size-4" />
            ) : (
              <Eye aria-hidden="true" className="size-4" />
            )}
          </button>
        </div>
        {errors.password ? (
          <p className="text-sm text-destructive">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      {serverError ? (
        <div
          role="alert"
          className="rounded-xl border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {serverError}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={isSubmitting}
        className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-brand-foreground shadow-[0_14px_32px_-18px_rgba(31,84,58,0.9)] transition-all hover:-translate-y-0.5 hover:bg-brand/90 disabled:pointer-events-none disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin"
            />
            Memproses login...
          </>
        ) : (
          <>
            <LogIn aria-hidden="true" className="size-4" />
            Masuk ke dashboard
          </>
        )}
      </button>
    </form>
  );
}
