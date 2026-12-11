"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound, Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { EntityAvatar } from "@/components/shared/entity-avatar";
import { TextField } from "@/components/shared/form-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useCurrentUser } from "@/hooks/use-session";
import { passwordSchema, profileSchema, type PasswordValues, type ProfileValues } from "@/schemas/settings.schema";
import { ApiError, getErrorMessage } from "@/services/api";
import { authService } from "@/services/auth.service";
import type { UserProfile } from "@/types";

function ProfileForm({ user }: { user: UserProfile }) {
  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, email: user.email, phone: user.phone },
    mode: "onTouched",
  });

  async function onSubmit(values: ProfileValues) {
    try {
      await authService.updateProfile(values);
      form.reset(values);
      toast.success("Profile updated");
    } catch (error) {
      if (error instanceof ApiError && error.field === "email") {
        form.setError("email", { message: error.message });
      } else {
        toast.error(getErrorMessage(error));
      }
    }
  }

  return (
    <Card>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="contents">
        <CardHeader>
          <CardTitle>Profile settings</CardTitle>
          <CardDescription>Your name appears on status changes, notes and job history.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <EntityAvatar name={user.name} className="size-14 [&_*]:text-base" />
            <div className="space-y-1">
              <p className="font-medium">{user.name}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>@{user.username}</span>
                <Badge variant="secondary">{user.role}</Badge>
              </div>
            </div>
          </div>
          <FieldGroup className="grid gap-5 sm:grid-cols-2">
            <TextField control={form.control} name="name" label="Full name" required className="sm:col-span-2" />
            <TextField control={form.control} name="email" label="Email" type="email" required />
            <TextField control={form.control} name="phone" label="Phone" inputMode="tel" />
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end gap-2 border-t">
          <Button type="submit" disabled={!form.formState.isDirty || form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <Spinner /> : <Save />}
            Save profile
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

function PasswordForm() {
  const form = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
    mode: "onTouched",
  });

  async function onSubmit(values: PasswordValues) {
    try {
      await authService.changePassword(values.currentPassword, values.newPassword);
      form.reset();
      toast.success("Password changed", { description: "Use the new password next time you sign in." });
    } catch (error) {
      if (error instanceof ApiError && error.field === "currentPassword") {
        form.setError("currentPassword", { message: error.message }, { shouldFocus: true });
      } else {
        toast.error(getErrorMessage(error));
      }
    }
  }

  return (
    <Card className="self-start">
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="contents">
        <CardHeader>
          <CardTitle>Change password</CardTitle>
          <CardDescription>Mock only — stored in this browser for the demo login.</CardDescription>
        </CardHeader>
        <CardContent>
          <FieldGroup>
            <TextField control={form.control} name="currentPassword" label="Current password" type="password" required autoComplete="current-password" />
            <TextField control={form.control} name="newPassword" label="New password" type="password" required autoComplete="new-password" description="At least 6 characters." />
            <TextField control={form.control} name="confirmPassword" label="Confirm new password" type="password" required autoComplete="new-password" />
          </FieldGroup>
        </CardContent>
        <CardFooter className="justify-end border-t">
          <Button type="submit" variant="outline" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? <Spinner /> : <KeyRound />}
            Update password
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}

export function ProfileSettings() {
  const user = useCurrentUser();
  if (!user) return null;
  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
      <ProfileForm key={user.id} user={user} />
      <PasswordForm />
    </div>
  );
}
