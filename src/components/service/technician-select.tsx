"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTechnicianOptions } from "@/hooks/use-technician-options";

export const UNASSIGNED = "__unassigned__";

interface TechnicianSelectProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  /** Allow choosing "Unassigned" (value becomes empty string). */
  allowUnassigned?: boolean;
  /** Keep showing this technician even if inactive. */
  currentId?: string | null;
  invalid?: boolean;
  disabled?: boolean;
  placeholder?: string;
  onBlur?: () => void;
}

export function TechnicianSelect({
  id,
  value,
  onChange,
  allowUnassigned = false,
  currentId,
  invalid,
  disabled,
  placeholder = "Select technician",
  onBlur,
}: TechnicianSelectProps) {
  const options = useTechnicianOptions(currentId);
  return (
    <Select
      value={value || (allowUnassigned ? UNASSIGNED : "")}
      onValueChange={(next) => onChange(next === UNASSIGNED ? "" : next)}
      disabled={disabled}
    >
      <SelectTrigger id={id} className="w-full" aria-invalid={invalid} onBlur={onBlur}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent position="popper">
        {allowUnassigned ? (
          <>
            <SelectItem value={UNASSIGNED}>
              <span className="text-muted-foreground">Unassigned — assign later</span>
            </SelectItem>
            <SelectSeparator />
          </>
        ) : null}
        {options.map((option) => (
          <SelectItem key={option.id} value={option.id} disabled={option.status === "inactive"}>
            <span className="flex w-full items-center justify-between gap-3">
              <span className="truncate">
                {option.name}
                {option.status === "inactive" ? " (inactive)" : ""}
              </span>
              <span className="text-xs text-muted-foreground tabular">
                {option.activeJobs} active
              </span>
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
