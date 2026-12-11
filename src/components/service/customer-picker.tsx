"use client";

import { Check, ChevronsUpDown, UserPlus } from "lucide-react";
import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useCustomers, useJobs } from "@/hooks/use-db";
import { cn } from "@/lib/utils";

interface CustomerPickerProps {
  id?: string;
  value: string;
  onChange: (customerId: string) => void;
  onAddNew?: () => void;
  invalid?: boolean;
}

/** Searchable combobox for choosing an existing customer. */
export function CustomerPicker({ id, value, onChange, onAddNew, invalid }: CustomerPickerProps) {
  const [open, setOpen] = useState(false);
  const customers = useCustomers();
  const jobs = useJobs();
  const selected = customers.find((customer) => customer.id === value);

  const jobCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const job of jobs) counts.set(job.customerId, (counts.get(job.customerId) ?? 0) + 1);
    return counts;
  }, [jobs]);

  const sorted = useMemo(() => [...customers].sort((a, b) => a.name.localeCompare(b.name)), [customers]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-invalid={invalid}
          className="h-10 w-full justify-between bg-card px-3 font-normal"
        >
          {selected ? (
            <span className="truncate">
              <span className="font-medium">{selected.name}</span>
              <span className="text-muted-foreground"> · {selected.mobile} · {selected.id}</span>
            </span>
          ) : (
            <span className="text-muted-foreground">Search by name, mobile number or customer ID…</span>
          )}
          <ChevronsUpDown className="text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-72 p-0" align="start">
        <Command>
          <CommandInput placeholder="Type a name, mobile or ID…" />
          <CommandList className="max-h-72">
            <CommandEmpty>No customer found.</CommandEmpty>
            <CommandGroup heading={`${customers.length} customers`}>
              {sorted.map((customer) => (
                <CommandItem
                  key={customer.id}
                  value={customer.id}
                  keywords={[customer.name, customer.mobile, customer.mobile.replace(/\s/g, ""), customer.email]}
                  onSelect={() => {
                    onChange(customer.id);
                    setOpen(false);
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{customer.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {customer.mobile} · {customer.id} · {jobCounts.get(customer.id) ?? 0} job
                      {(jobCounts.get(customer.id) ?? 0) === 1 ? "" : "s"}
                    </p>
                  </div>
                  <Check className={cn("size-4", customer.id === value ? "opacity-100" : "opacity-0")} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
          {onAddNew ? (
            <div className="border-t p-1">
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start"
                onClick={() => {
                  setOpen(false);
                  onAddNew();
                }}
              >
                <UserPlus /> Add a new customer instead
              </Button>
            </div>
          ) : null}
        </Command>
      </PopoverContent>
    </Popover>
  );
}
