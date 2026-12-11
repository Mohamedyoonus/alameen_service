"use client";

import { ClipboardList, Search, UserCog, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { NAV_ITEMS } from "@/components/layout/nav-config";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { useCustomers, useJobRows, useTechnicians } from "@/hooks/use-db";

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <kbd className="pointer-events-none inline-flex h-5 items-center gap-0.5 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
      {children}
    </kbd>
  );
}

export function GlobalSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const jobs = useJobRows();
  const customers = useCustomers();
  const technicians = useTechnicians();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.key === "k" || event.key === "K") && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  function go(href: string) {
    setOpen(false);
    setQuery("");
    router.push(href);
  }

  const searching = query.trim().length > 0;
  const visibleJobs = searching ? jobs : jobs.slice(0, 5);

  return (
    <>
      <Button
        variant="outline"
        className="hidden h-8 w-64 justify-start gap-2 bg-background px-2.5 font-normal text-muted-foreground lg:flex"
        onClick={() => setOpen(true)}
      >
        <Search />
        <span className="flex-1 text-left">Search jobs, customers…</span>
        <Kbd>Ctrl K</Kbd>
      </Button>
      <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Search" onClick={() => setOpen(true)}>
        <Search />
      </Button>

      <CommandDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
        title="Global search"
        description="Search service jobs, customers, technicians and pages"
        className="sm:max-w-xl"
      >
        <Command>
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder="Search by job number, customer, mobile, device…"
          />
          <CommandList className="max-h-[min(420px,60vh)]">
            <CommandEmpty>No matches for “{query}”.</CommandEmpty>

            <CommandGroup heading={searching ? "Service jobs" : "Recent service jobs"}>
              {visibleJobs.map((job) => (
                <CommandItem
                  key={job.id}
                  value={`job ${job.id}`}
                  keywords={[job.jobNumber, job.customerName, job.customerMobile, job.deviceLabel, job.device.serialNumber]}
                  onSelect={() => go(`/service/${job.id}`)}
                >
                  <ClipboardList />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {job.jobNumber} · {job.customerName}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {job.deviceLabel} · {job.customerMobile}
                    </p>
                  </div>
                  <StatusBadge status={job.status} short />
                </CommandItem>
              ))}
            </CommandGroup>

            {searching ? (
              <>
                <CommandSeparator />
                <CommandGroup heading="Customers">
                  {customers.map((customer) => (
                    <CommandItem
                      key={customer.id}
                      value={`customer ${customer.id}`}
                      keywords={[customer.name, customer.mobile, customer.email, customer.id]}
                      onSelect={() => go(`/customers/${customer.id}`)}
                    >
                      <Users />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{customer.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {customer.id} · {customer.mobile}
                        </p>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
                <CommandSeparator />
                <CommandGroup heading="Technicians">
                  {technicians.map((technician) => (
                    <CommandItem
                      key={technician.id}
                      value={`technician ${technician.id}`}
                      keywords={[technician.name, technician.mobile, technician.specialization]}
                      onSelect={() => go(`/technicians/${technician.id}`)}
                    >
                      <UserCog />
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{technician.name}</p>
                        <p className="truncate text-xs text-muted-foreground">{technician.specialization}</p>
                      </div>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            ) : null}

            <CommandSeparator />
            <CommandGroup heading="Go to">
              {NAV_ITEMS.map((item) => (
                <CommandItem key={item.href} value={`page ${item.title}`} keywords={[item.title]} onSelect={() => go(item.href)}>
                  <item.icon />
                  {item.title}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
