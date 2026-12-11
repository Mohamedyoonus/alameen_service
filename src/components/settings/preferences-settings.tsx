"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { toast } from "sonner";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldContent, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useSettings } from "@/hooks/use-db";
import { useTheme } from "@/hooks/use-theme";
import { DATE_FORMAT_OPTIONS, PAGE_SIZE_OPTIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { getErrorMessage } from "@/services/api";
import { settingsService } from "@/services/settings.service";
import type { DateFormatPreference, ThemePreference, UiPreferences } from "@/types";

const THEMES: { value: ThemePreference; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function PreferencesSettings() {
  const { preferences } = useSettings();
  const { theme, setTheme } = useTheme();

  async function save(values: Partial<UiPreferences>) {
    try {
      await settingsService.updatePreferences(values);
      toast.success("Preference saved");
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>User interface preferences</CardTitle>
        <CardDescription>Changes apply immediately on this device.</CardDescription>
      </CardHeader>
      <CardContent>
        <FieldGroup>
          <Field>
            <FieldLabel>Theme</FieldLabel>
            <RadioGroup
              value={theme}
              onValueChange={(value) => setTheme(value as ThemePreference)}
              className="grid max-w-lg grid-cols-3 gap-3"
            >
              {THEMES.map((option) => (
                <label
                  key={option.value}
                  htmlFor={`theme-${option.value}`}
                  className={cn(
                    "flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-3 text-sm transition-colors hover:bg-muted/50",
                    theme === option.value && "border-primary/50 bg-primary/5",
                  )}
                >
                  <option.icon className="size-5 text-muted-foreground" />
                  <span className="font-medium">{option.label}</span>
                  <RadioGroupItem id={`theme-${option.value}`} value={option.value} className="sr-only" />
                </label>
              ))}
            </RadioGroup>
          </Field>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="date-format">Date format</FieldLabel>
              <Select
                value={preferences.dateFormat}
                onValueChange={(value) => save({ dateFormat: value as DateFormatPreference })}
              >
                <SelectTrigger id="date-format" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DATE_FORMAT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label} <span className="text-muted-foreground">({option.value})</span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>Used in tables, job details and exports.</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="page-size">Default rows per page</FieldLabel>
              <Select value={String(preferences.pageSize)} onValueChange={(value) => save({ pageSize: Number(value) })}>
                <SelectTrigger id="page-size" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PAGE_SIZE_OPTIONS.map((size) => (
                    <SelectItem key={size} value={String(size)}>
                      {size} rows
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldDescription>Applies the next time a table is opened.</FieldDescription>
            </Field>
          </div>

          <Field orientation="horizontal" className="rounded-lg border p-3">
            <FieldContent>
              <FieldLabel htmlFor="compact-tables">Compact tables</FieldLabel>
              <FieldDescription>Reduce row height to fit more records on screen.</FieldDescription>
            </FieldContent>
            <Switch
              id="compact-tables"
              checked={preferences.compactTables}
              onCheckedChange={(checked) => save({ compactTables: checked })}
            />
          </Field>
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
