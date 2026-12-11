"use client";

import { format } from "date-fns";
import {
  Download,
  Ellipsis,
  Eye,
  Pencil,
  Power,
  UserCheck,
  UserCog,
  UserPlus,
  UserX,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

import { DataTable, SortableHeader, createDataTableColumns } from "@/components/shared/data-table";
import { EmptyState } from "@/components/shared/empty-state";
import { EntityAvatar } from "@/components/shared/entity-avatar";
import { PageHeader } from "@/components/shared/page-header";
import { SearchInput } from "@/components/shared/search-input";
import { StatCard } from "@/components/shared/stat-card";
import { TechnicianFormDialog } from "@/components/technicians/technician-form-dialog";
import { TechnicianStatusDialog } from "@/components/technicians/technician-status-dialog";
import { WorkloadOverview } from "@/components/technicians/workload-overview";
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
import { Switch } from "@/components/ui/switch";
import { useJobs, useTechnicians } from "@/hooks/use-db";
import { useDateFormat } from "@/hooks/use-date-format";
import { cn } from "@/lib/utils";
import type { Technician } from "@/types";
import { exportCsv } from "@/utils/csv";
import { formatDate } from "@/utils/date";
import { matchesQuery } from "@/utils/format";
import { countByStatus } from "@/utils/metrics";

interface TechnicianRow extends Technician {
  activeJobs: number;
  completedJobs: number;
  totalJobs: number;
}

type StatusFilterValue = "all" | "active" | "inactive";

const column = createDataTableColumns<TechnicianRow>();

export function TechniciansView() {
  const technicians = useTechnicians();
  const jobs = useJobs();
  const { pattern } = useDateFormat();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilterValue>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [editing, setEditing] = useState<Technician | null>(null);
  const [toggling, setToggling] = useState<Technician | null>(null);
  const [toggleOpen, setToggleOpen] = useState(false);

  const rows = useMemo<TechnicianRow[]>(
    () =>
      technicians.map((technician) => {
        const counts = countByStatus(jobs.filter((job) => job.technicianId === technician.id));
        return {
          ...technician,
          activeJobs: counts.received + counts.in_progress + counts.ready,
          completedJobs: counts.ready + counts.delivered,
          totalJobs: counts.received + counts.in_progress + counts.ready + counts.delivered,
        };
      }),
    [technicians, jobs],
  );

  const filtered = useMemo(
    () =>
      rows.filter(
        (row) =>
          (statusFilter === "all" || row.status === statusFilter) &&
          matchesQuery(query, row.name, row.mobile, row.email, row.specialization, row.id),
      ),
    [rows, query, statusFilter],
  );

  const activeCount = rows.filter((row) => row.status === "active").length;
  const openJobs = rows.reduce((sum, row) => sum + (row.status === "active" ? row.activeJobs : 0), 0);

  const openCreate = useCallback(() => {
    setEditing(null);
    setFormKey((key) => key + 1);
    setFormOpen(true);
  }, []);
  const openEdit = useCallback((technician: Technician) => {
    setEditing(technician);
    setFormKey((key) => key + 1);
    setFormOpen(true);
  }, []);
  const openToggle = useCallback((technician: Technician) => {
    setToggling(technician);
    setToggleOpen(true);
  }, []);

  const columns = useMemo(
    () => [
      column.accessor("name", {
        header: ({ column: col }) => <SortableHeader column={col} title="Technician" />,
        sortFn: "text",
        cell: ({ row }) => (
          <div className="flex min-w-0 items-center gap-3">
            <EntityAvatar name={row.original.name} muted={row.original.status === "inactive"} />
            <div className="min-w-0">
              <Link href={`/technicians/${row.original.id}`} className="block truncate font-medium hover:underline">
                {row.original.name}
              </Link>
              <p className="text-xs text-muted-foreground">{row.original.id}</p>
            </div>
          </div>
        ),
      }),
      column.accessor("mobile", {
        header: "Contact",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="min-w-0">
            <p className="whitespace-nowrap tabular">{row.original.mobile}</p>
            <p className="max-w-52 truncate text-xs text-muted-foreground">{row.original.email}</p>
          </div>
        ),
      }),
      column.accessor("specialization", {
        header: ({ column: col }) => <SortableHeader column={col} title="Specialization" />,
        sortFn: "text",
        meta: { className: "hidden lg:table-cell" },
        cell: ({ row }) => <span className="block max-w-56 truncate">{row.original.specialization}</span>,
      }),
      column.accessor("activeJobs", {
        header: ({ column: col }) => <SortableHeader column={col} title="Assigned" />,
        sortFn: "basic",
        sortDescFirst: true,
        cell: ({ row }) => <span className="font-medium tabular">{row.original.activeJobs}</span>,
      }),
      column.accessor("completedJobs", {
        header: ({ column: col }) => <SortableHeader column={col} title="Completed" />,
        sortFn: "basic",
        sortDescFirst: true,
        meta: { className: "hidden sm:table-cell" },
        cell: ({ row }) => <span className="tabular">{row.original.completedJobs}</span>,
      }),
      column.accessor("status", {
        header: ({ column: col }) => <SortableHeader column={col} title="Status" />,
        sortFn: "text",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <Switch
              checked={row.original.status === "active"}
              onCheckedChange={() => openToggle(row.original)}
              aria-label={`${row.original.status === "active" ? "Deactivate" : "Activate"} ${row.original.name}`}
              size="sm"
            />
            <Badge
              variant="secondary"
              className={cn(row.original.status === "active" ? "bg-success/10 text-success" : "text-muted-foreground")}
            >
              {row.original.status === "active" ? "Active" : "Inactive"}
            </Badge>
          </div>
        ),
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
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem asChild>
                <Link href={`/technicians/${row.original.id}`}>
                  <Eye /> View assigned jobs
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={`/technicians/${row.original.id}?tab=completed`}>
                  <UserCheck /> View completed jobs
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => openEdit(row.original)}>
                <Pencil /> Edit technician
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant={row.original.status === "active" ? "destructive" : "default"}
                onSelect={() => openToggle(row.original)}
              >
                {row.original.status === "active" ? <UserX /> : <Power />}
                {row.original.status === "active" ? "Deactivate" : "Activate"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      }),
    ],
    [openEdit, openToggle],
  );

  function handleExport() {
    exportCsv(`technicians-${format(new Date(), "yyyy-MM-dd")}`, filtered, [
      { header: "Technician ID", value: (row) => row.id },
      { header: "Name", value: (row) => row.name },
      { header: "Mobile", value: (row) => row.mobile },
      { header: "Email", value: (row) => row.email },
      { header: "Address", value: (row) => row.address },
      { header: "Specialization", value: (row) => row.specialization },
      { header: "Status", value: (row) => (row.status === "active" ? "Active" : "Inactive") },
      { header: "Assigned (open) Jobs", value: (row) => row.activeJobs },
      { header: "Completed Jobs", value: (row) => row.completedJobs },
      { header: "Joined", value: (row) => formatDate(row.joinedAt, pattern) },
    ]);
    toast.success(`Exported ${filtered.length} technician${filtered.length === 1 ? "" : "s"} to CSV`);
  }

  return (
    <>
      <PageHeader
        description="Manage your repair team, their availability and current workload."
        actions={
          <>
            <Button variant="outline" onClick={handleExport} disabled={filtered.length === 0}>
              <Download /> Export CSV
            </Button>
            <Button onClick={openCreate}>
              <UserPlus /> Add Technician
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatCard label="Total technicians" value={rows.length} icon={UserCog} />
        <StatCard
          label="Active"
          value={activeCount}
          icon={UserCheck}
          iconClassName="bg-success/10 text-success"
          hint={`${rows.length - activeCount} inactive`}
        />
        <StatCard label="Open jobs assigned" value={openJobs} icon={Power} hint="Across active technicians" />
        <StatCard
          label="Average workload"
          value={activeCount ? (openJobs / activeCount).toFixed(1) : "0"}
          icon={UserCog}
          hint="Open jobs per active technician"
        />
      </div>

      <WorkloadOverview technicians={technicians} jobs={jobs} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput value={query} onChange={setQuery} placeholder="Search name, mobile, specialization…" />
        <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as StatusFilterValue)}>
          <SelectTrigger className="w-full bg-card sm:w-40" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        getRowId={(row) => row.id}
        initialSorting={[{ id: "activeJobs", desc: true }]}
        resetKey={`${query}|${statusFilter}`}
        totalCount={rows.length}
        itemLabel="technicians"
        emptyState={
          <EmptyState
            icon={UserCog}
            title="No technicians found"
            description={rows.length === 0 ? "Add your first technician to start assigning jobs." : "Try a different search."}
            action={
              rows.length === 0 ? (
                <Button onClick={openCreate}>
                  <UserPlus /> Add Technician
                </Button>
              ) : null
            }
          />
        }
      />

      <TechnicianFormDialog key={formKey} open={formOpen} onOpenChange={setFormOpen} technician={editing} />
      <TechnicianStatusDialog technician={toggling} open={toggleOpen} onOpenChange={setToggleOpen} />
    </>
  );
}
