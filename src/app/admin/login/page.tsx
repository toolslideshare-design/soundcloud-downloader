"use client";

import { loginAction, type AuthActionState } from "@/actions/admin/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState } from "react";

const initialState: AuthActionState = {};

function LoginForm() {
  const searchParams = useSearchParams();
  const configError = searchParams.get("error") === "session-config";
  const [state, formAction, pending] = useActionState(
    loginAction,
    initialState,
  );

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="space-y-2 text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Admin Panel
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Sign in to continue
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage content, blog posts, and site settings.
          </p>
        </div>

        {configError ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            Session configuration error. Check SESSION_SECRET in .env.local
            (minimum 32 characters).
          </p>
        ) : null}

        <form
          action={formAction}
          className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-premium-lg sm:p-8"
        >
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              name="username"
              autoComplete="username"
              required
              disabled={pending}
              className="h-11"
              placeholder="Enter username"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              disabled={pending}
              className="h-11"
              placeholder="Enter password"
            />
          </div>

          {state.error ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {state.error}
            </p>
          ) : null}

          <Button
            type="submit"
            disabled={pending}
            className="btn-primary-gradient h-11 w-full border-0"
          >
            {pending ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Signing in…
              </>
            ) : (
              "Sign in"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center text-sm text-muted-foreground">
          Loading…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
