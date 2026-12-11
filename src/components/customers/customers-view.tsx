"use client";

import { format } from "date-fns";
import { Download, Ellipsis, Eye, FilePlus, Pencil, Trash, UserPlus, Users } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import { CustomerFormDialog } from "@/components/customers/customer-form-dialog";
import { DeleteCustomerDialog } from "@/components/customers/delete-customer-dialog";
import {
  DataTable,
  SortableHeader,
  createDataTableColumns,
} from "@/components/shared/data-table";
import { DateRangeFilter, EMPTY_RANGE, rangeToDates, type DateRangeValue } from "@/components/shared/date-range-filter";
import { EmptyState } from "@/components/shared/empty-state";
import { EntityAvatar } from "@/components/shared/entity-avatar";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { ResetFiltersButton } from "@/components/service/job-filters";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCustomers, useJobs } from "@/hooks/use-db";
import { useDateFormat } from "@/hooks/use-date-format";
import type { Customer } from "@/types";
import { exportCsv } from "@/utils/csv";
import { formatDate, isWithinRange } from "@/utils/date";
import { matchesQuery } from "@/utils/format";

interface CustomerRow extends Customer {
  totalJobs: number;
  activeJobs: number;
  lastVisit: string | null;
}

type HistoryFilter = "all" | "active" | "repeat" | "none";

const HISTORY_LABELS: Record<HistoryFilter, string> = {
  all: "All customers",
  active: "With active jobs",
  repeat: "Repeat customers",
  none: "No service history",
};

const column = createDataTableColumns<CustomerRow>();

export function CustomersView() {
  const customers = useCustomers();
  const jobs = useJobs();
  const { pattern } = useDateFormat();

  const [query, setQuery] = useState("");
  const [history, setHistory] = useState<HistoryFilter>("all");
  const [range, setRange] = useState<DateRangeValue>(EMPTY_RANGE);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [deleting, setDeleting] = useState<Customer | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  const rows = useMemo<CustomerRow[]>(() => {
    const stats = new Map<string, { total: number; active: number; last: string | null }>();
    for (const job of jobs) {
      const entry = stats.get(job.customerId) ?? { total: 0, active: 0, last: null };
      entry.total += 1;
      if (job.status !== "delivered") entry.active += 1;
      if (!entry.last || job.receivedAt > entry.last) entry.last = job.receivedAt;
      stats.set(job.customerId, entry);
    }
    return customers.map((customer) => {
      const entry = stats.get(customer.id);
      return { ...customer, totalJobs: entry?.total ?? 0, activeJobs: entry?.active ?? 0, lastVisit: entry?.last ?? null };
    });
  }, [customers, jobs]);

  const filtered = useMemo(() => {
    const { from, to } = rangeToDates(range);
    return rows.filter((row) => {
      if (history === "active" && row.activeJobs === 0) return false;
      if (history === "repeat" && row.totalJobs < 2) return false;
      if (history === "none" && row.totalJobs > 0) return false;
      if ((from || to) && !isWithinRange(row.createdAt, from, to)) return false;
      return matchesQuery(query, row.name, row.mobile, row.email, row.id, row.address);
    });
  }, [rows, query, history, range]);

  function openCreate() {
    setEditing(null);
    setFormKey((key) => key + 1);
    setFormOpen(true);
  }

  const openEdit = useCallback((customer: Customer) => {
    setEditing(customer);
    setFormKey((key) => key + 1);
    setFormOpen(true);
  }, []);

  const openDelete = useCallback((customer: Customer) => {
    setDeleting(customer);
    setDeleteOpen(true);
  }, []);

  const columns = useMemo(
    () => [
      column.accessor("name", {
        header: ({ column: col }) => <SortableHeader column={col} title="Customer" />,
        sortFn: "text",
        cell: ({ row }) => (
          <div className="flex min-w-0 items-center gap-3">
            <EntityAvatar name={row.original.name} />
            <div className="min-w-0">
              <Link href={`/customers/${row.original.id}`} className="block max-w-48 truncate font-medium hover:underline">
                {row.original.name}
              </Link>
              <p className="text-xs text-muted-foreground">{row.original.id}</p>
            </div>
          </div>
        ),
      }),
      column.accessor("mobile", {
        header: "Mobile",
        enableSorting: false,
        cell: ({ row }) => <span className="whitespace-nowrap tabular">{row.original.mobile}</span>,
      }),
      column.accessor("email", {
        header: ({ column: col }) => <SortableHeader column={col} title="Email" />,
        sortFn: "text",
        meta: { className: "hidden md:table-cell" },
        cell: ({ row }) =>
          row.original.email ? (
            <span className="block max-w-56 truncate">{row.original.email}</span>
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      }),
      column.accessor("address", {
        header: "Address",
        enableSorting: false,
        meta: { className: "hidden 2xl:table-cell" },
        cell: ({ row }) => (
          <span className="block max-w-64 truncate text-muted-foreground" title={row.original.address}>
            {row.original.address || "—"}
          </span>
        ),
      }),
      column.accessor("totalJobs", {
        header: ({ column: col }) => <SortableHeader column={col} title="Service jobs" />,
        sortFn: "basic",
        sortDescFirst: true,
        meta: { className: "hidden sm:table-cell" },
        cell: ({ row }) => (
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="font-medium tabular">{row.original.totalJobs}</span>
            {row.original.activeJobs > 0 ? (
              <Badge variant="secondary" className="bg-primary/10 text-primary">
                {row.original.activeJobs} active
              </Badge>
            ) : null}
          </div>
        ),
      }),
      column.accessor("createdAt", {
        header: ({ column: col }) => <SortableHeader column={col} title="Registered" />,
        sortFn: "basic",
        sortDescFirst: true,
        meta: { className: "hidden lg:table-cell" },
        cell: ({ row }) => <span className="whitespace-nowrap">{formatDate(row.original.createdAt, pattern)}</span>,
      }),
      column.display({
        id: "actions",
        header: () => <span className="sr-only">Actions</span>,
        meta: { className: "w-px text-right" },
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${row.original.name}`}>
                <Ellipsis />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem asChild>
                <Link href={`/customers/${row.original.id}`}>
                  <Eye /> View details
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => openEdit(row.original)}>
                <Pencil /> Edit customer
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/service/new?customer=${row.original.id}`}>
                  <FilePlus /> New service job
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => openDelete(row.original)}>
                <Trash /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }),
    ],
    [pattern, openEdit, openDelete],
  );

  const filtersActive = query !== "" || history !== "all" || Boolean(range.from || range.to);

  function handleExport() {
    if (filtered.length === 0) {
      toast.info("There are no customers to export with the current filters.");
      return;
    }
    exportCsv(`customers-${format(new Date(), "yyyy-MM-dd")}`, filtered, [
      { header: "Customer ID", value: (row) => row.id },
      { header: "Full Name", value: (row) => row.name },
      { header: "Mobile", value: (row) => row.mobile },
      { header: "Email", value: (row) => row.email },
      { header: "Address", value: (row) => row.address },
      { header: "Registration Date", value: (row) => formatDate(row.createdAt, pattern) },
      { header: "Total Jobs", value: (row) => row.totalJobs },
      { header: "Active Jobs", value: (row) => row.activeJobs },
      { header: "Last Visit", value: (row) => (row.lastVisit ? formatDate(row.lastVisit, pattern) : "") },
    ]);
    toast.success(`Exported ${filtered.length} customer${filtered.length === 1 ? "" : "s"} to CSV`);
  }

  return (
    <>
      <PageHeader
        description="Customer records, contact details and their service history."
        actions={
          <>
            <Button variant="outline" onClick={handleExport}>
              <Download /> Export CSV
            </Button>
            <Button onClick={openCreate}>
              <UserPlus /> Add Customer
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        <SearchInput value={query} onChange={setQuery} placeholder="Search name, mobile, email or ID…" />
        <Select value={history} onValueChange={(value) => setHistory(value as HistoryFilter)}>
          <SelectTrigger className="w-full bg-card sm:w-48" aria-label="Filter by service history">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(HISTORY_LABELS) as HistoryFilter[]).map((key) => (
              <SelectItem key={key} value={key}>
                {HISTORY_LABELS[key]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DateRangeFilter value={range} onChange={setRange} label="Registered" />
        <ResetFiltersButton
          visible={filtersActive}
          onClick={() => {
            setQuery("");
            setHistory("all");
            setRange(EMPTY_RANGE);
          }}
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        getRowId={(row) => row.id}
        initialSorting={[{ id: "createdAt", desc: true }]}
        resetKey={[query, history, range.from, range.to].join("|")}
        totalCount={rows.length}
        itemLabel="customers"
        emptyState={
          <EmptyState
            icon={Users}
            title={rows.length === 0 ? "No customers yet" : "No customers match your search"}
            description={
              rows.length === 0
                ? "Add your first customer or create a service job to register one."
                : "Try a different name or mobile number, or clear the filters."
            }
            action={
              rows.length === 0 ? (
                <Button onClick={openCreate}>
                  <UserPlus /> Add Customer
                </Button>
              ) : null
            }
          />
        }
      />

      <CustomerFormDialog key={formKey} open={formOpen} onOpenChange={setFormOpen} customer={editing} />
      <DeleteCustomerDialog customer={deleting} open={deleteOpen} onOpenChange={setDeleteOpen} />
    </>
  );
}
