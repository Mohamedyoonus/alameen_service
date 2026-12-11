"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ClipboardCheck, Eye, EyeOff, Lock, Printer, UserCog, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { ForgotPasswordDialog } from "@/components/auth/forgot-password-dialog";
import { BusinessLogo } from "@/components/shared/business-logo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";
import { DEFAULT_USERS } from "@/data/defaults";
import { useDb } from "@/hooks/use-db";
import { useSession } from "@/hooks/use-session";
import { loginSchema, type LoginValues } from "@/schemas/auth.schema";
import { getErrorMessage } from "@/services/api";
import { authService } from "@/services/auth.service";

const FEATURES = [
  { icon: ClipboardCheck, title: "Every device, tracked", text: "From check-in to delivery with a full status history." },
  { icon: UserCog, title: "Technician workload", text: "Assign jobs and see who is free at a glance." },
  { icon: Printer, title: "Professional job cards", text: "Print an A4 service receipt in one click." },
];

/** Only allow in-app redirects after sign in. */
function safeNext(): string {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") && next !== "/login" ? next : "/dashboard";
}

export function LoginView() {
  const router = useRouter();
  const session = useSession();
  const business = useDb((db) => db.settings.business);
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: "", password: "", remember: true },
  });
  const pending = form.formState.isSubmitting;

  // Already signed in (e.g. opened /login in a new tab).
  useEffect(() => {
    if (session) router.replace(safeNext());
  }, [session, router]);

  async function onSubmit(values: LoginValues) {
    setFormError(null);
    try {
      const result = await authService.login(values.identifier, values.password, values.remember);
      toast.success(`Welcome back, ${result.name.split(" ")[0]}!`);
      router.replace(safeNext());
    } catch (error) {
      setFormError(getErrorMessage(error));
      form.setValue("password", "");
      form.setFocus("password");
    }
  }

  function fillDemo(index: number) {
    const user = DEFAULT_USERS[index];
    form.setValue("identifier", user.username, { shouldValidate: true });
    form.setValue("password", user.password, { shouldValidate: true });
    setFormError(null);
  }

  return (
    <div className="grid min-h-svh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      {/* Brand panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-primary p-10 text-primary-foreground lg:flex">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        <div className="relative flex items-center gap-3">
          <BusinessLogo logo={business.logo} name={business.name} className="size-10 bg-white text-primary" />
          <div>
            <p className="font-semibold">{business.name}</p>
            <p className="text-sm text-primary-foreground/75">Service Management</p>
          </div>
        </div>

        <div className="relative max-w-md space-y-8">
          <div className="space-y-3">
            <h2 className="text-3xl leading-tight font-semibold tracking-tight">
              Run your laptop &amp; PC repair desk with confidence.
            </h2>
            <p className="text-primary-foreground/80">
              Register devices, assign technicians, track every repair and hand over with a printed job card — all in
              one place.
            </p>
          </div>
          <ul className="space-y-4">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white/12 ring-1 ring-white/20">
                  <feature.icon className="size-4" />
                </span>
                <div>
                  <p className="text-sm font-medium">{feature.title}</p>
                  <p className="text-sm text-primary-foreground/75">{feature.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs text-primary-foreground/70">
          Frontend preview · sample data is stored in this browser only.
        </p>
      </aside>

      {/* Form */}
      <main className="flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm space-y-8">
          <div className="flex items-center gap-3 lg:hidden">
            <BusinessLogo logo={business.logo} name={business.name} />
            <p className="font-semibold">{business.name}</p>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl font-semibold tracking-tight">Sign in to your account</h1>
            <p className="text-sm text-muted-foreground">Enter your credentials to access the service desk.</p>
          </div>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5" noValidate>
            {formError ? (
              <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-sm text-destructive">
                {formError}
              </div>
            ) : null}

            <Controller
              control={form.control}
              name="identifier"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="identifier">Username or email</FieldLabel>
                  <InputGroup className="h-10 bg-card">
                    <InputGroupAddon>
                      <UserRound aria-hidden />
                    </InputGroupAddon>
                    <InputGroupInput
                      {...field}
                      id="identifier"
                      autoComplete="username"
                      autoFocus
                      placeholder="admin or admin@alameencomputers.com"
                      aria-invalid={fieldState.invalid}
                    />
                  </InputGroup>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="password"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <div className="flex items-center justify-between">
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <ForgotPasswordDialog />
                  </div>
                  <InputGroup className="h-10 bg-card">
                    <InputGroupAddon>
                      <Lock aria-hidden />
                    </InputGroupAddon>
                    <InputGroupInput
                      {...field}
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      aria-invalid={fieldState.invalid}
                    />
                    <InputGroupAddon align="inline-end">
                      <InputGroupButton
                        size="icon-xs"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword((value) => !value)}
                      >
                        {showPassword ? <EyeOff /> : <Eye />}
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldError errors={[fieldState.error]} />
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="remember"
              render={({ field }) => (
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="remember"
                    checked={field.value}
                    onCheckedChange={(value) => field.onChange(value === true)}
                  />
                  <Label htmlFor="remember" className="font-normal">
                    Remember me on this device
                  </Label>
                </div>
              )}
            />

            <Button type="submit" className="h-10 w-full" disabled={pending}>
              {pending ? <Spinner /> : null}
              {pending ? "Signing in…" : "Sign in"}
            </Button>
          </form>

          <div className="rounded-xl border bg-card p-4 text-sm">
            <p className="font-medium">Demo accounts</p>
            <p className="mt-0.5 text-xs text-muted-foreground">Click to fill the sign-in form.</p>
            <div className="mt-3 grid gap-2">
              {DEFAULT_USERS.map((user, index) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => fillDemo(index)}
                  className="flex items-center justify-between rounded-lg border px-3 py-2 text-left transition-colors hover:bg-muted/60"
                >
                  <span>
                    <span className="block font-medium">{user.role}</span>
                    <span className="block font-mono text-xs text-muted-foreground">
                      {user.username} / {user.password}
                    </span>
                  </span>
                  <span className="text-xs font-medium text-primary">Use</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
