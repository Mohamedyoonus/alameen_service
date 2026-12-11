"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MailCheck } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { TextField } from "@/components/shared/form-fields";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/schemas/auth.schema";
import { authService } from "@/services/auth.service";

export function ForgotPasswordDialog() {
  const [open, setOpen] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: ForgotPasswordValues) {
    await authService.requestPasswordReset(values.email);
    setSentTo(values.email);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setSentTo(null);
          form.reset();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="link" className="h-auto p-0 text-sm">
          Forgot password?
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        {sentTo ? (
          <div className="grid gap-4">
            <DialogHeader>
              <span className="mb-1 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <MailCheck className="size-5" />
              </span>
              <DialogTitle>Check your inbox</DialogTitle>
              <DialogDescription>
                If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, password reset
                instructions will be sent. In this frontend demo no email is actually sent — sign in with the demo
                credentials instead.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button onClick={() => setOpen(false)}>Back to sign in</Button>
            </DialogFooter>
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              // This dialog renders inside the sign-in form's React tree; keep its submit from bubbling there.
              event.stopPropagation();
              void form.handleSubmit(onSubmit)(event);
            }}
            className="grid gap-4"
            noValidate
          >
            <DialogHeader>
              <DialogTitle>Reset your password</DialogTitle>
              <DialogDescription>Enter the email address linked to your account.</DialogDescription>
            </DialogHeader>
            <TextField
              control={form.control}
              name="email"
              label="Email address"
              type="email"
              autoComplete="email"
              placeholder="you@company.com"
              required
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? <Spinner /> : null}
                Send reset link
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
