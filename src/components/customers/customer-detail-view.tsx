"use client";

import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  FilePlus,
  Hash,
  Mail,
  MapPin,
  Pencil,
  Phone,
  SearchX,
  Trash,
} from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { CustomerFormDialog } from "@/components/customers/customer-form-dialog";
import { DeleteCustomerDialog } from "@/components/customers/delete-customer-dialog";
import { DetailItem } from "@/components/shared/detail-item";
import { EmptyState } from "@/components/shared/empty-state";
import { EntityAvatar } from "@/components/shared/entity-avatar";
import { StatCard } from "@/components/shared/stat-card";
import { JobsTable } from "@/components/service/jobs-table";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useCustomer, useJobRows } from "@/hooks/use-db";
import { useDateFormat } from "@/hooks/use-date-format";
import { STATUS_CONFIG } from "@/lib/constants";
import { formatRelative } from "@/utils/date";
import { countByStatus } from "@/utils/metrics";

export function CustomerDetailView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const customer = useCustomer(id);
  const allRows = useJobRows();
  const fmt = useDateFormat();
  const [editOpen, setEditOpen] = useState(false);
  const [editKey, setEditKey] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const history = useMemo(() => allRows.filter((job) => job.customerId === id), [allRows, id]);
  const counts = countByStatus(history);
  const lastVisit = history[0]?.receivedAt ?? null;

  if (!customer) {
    return (
      <div className="rounded-xl bg-card ring-1 ring-foreground/10">
        <EmptyState
          icon={SearchX}
          title="Customer not found"
          description="This customer may have been deleted, or the link is incorrect."
          action={
            <Button asChild>
              <Link href="/customers">
                <ArrowLeft /> Back to customers
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const active = counts.received + counts.in_progress + counts.ready;

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="self-start">
          <CardContent className="space-y-5">
            <div className="flex flex-col items-center gap-3 text-center">
              <EntityAvatar name={customer.name} className="size-16 [&_*]:text-lg" />
              <div>
                <h2 className="text-lg font-semibold">{customer.name}</h2>
                <p className="text-sm text-muted-foreground">Customer since {fmt.date(customer.createdAt)}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant="outline" onClick={() => {
                setEditKey((key) => key + 1);
                setEditOpen(true);
              }}>
                <Pencil /> Edit
              </Button>
              <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => setDeleteOpen(true)}>
                <Trash /> Delete
              </Button>
              <Button asChild className="col-span-2">
                <Link href={`/service/new?customer=${customer.id}`}>
                  <FilePlus /> New service job
                </Link>
              </Button>
            </div>
            <Separator />
            <dl className="space-y-4">
              <DetailItem icon={Hash} label="Customer ID" value={customer.id} />
              <DetailItem
                icon={Phone}
                label="Mobile number"
                value={<a href={`tel:${customer.mobile.replace(/\s/g, "")}`} className="hover:underline">{customer.mobile}</a>}
              />
              <DetailItem
                icon={Mail}
                label="Email"
                value={customer.email ? <a href={`mailto:${customer.email}`} className="hover:underline">{customer.email}</a> : ""}
              />
              <DetailItem icon={MapPin} label="Address" value={customer.address} />
              <DetailItem icon={CalendarDays} label="Registration date" value={fmt.dateTime(customer.createdAt)} />
            </dl>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-6">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard label="Total service jobs" value={history.length} icon={ClipboardList} />
            <StatCard
              label="Active jobs"
              value={active}
              icon={STATUS_CONFIG.in_progress.icon}
              iconClassName={STATUS_CONFIG.in_progress.iconClassName}
            />
            <StatCard
              label="Delivered"
              value={counts.delivered}
              icon={STATUS_CONFIG.delivered.icon}
              iconClassName={STATUS_CONFIG.delivered.iconClassName}
            />
            <StatCard
              label="Last visit"
              value={<span className="text-lg">{lastVisit ? formatRelative(lastVisit) : "—"}</span>}
              icon={CalendarDays}
              hint={lastVisit ? fmt.date(lastVisit) : "No visits yet"}
            />
          </div>

          <Card className="gap-0 pb-0">
            <CardHeader className="pb-4">
              <CardTitle>Service history</CardTitle>
              <CardDescription>All devices this customer has brought in for service</CardDescription>
            </CardHeader>
            <CardContent className="px-0 [&>div]:rounded-none [&>div]:ring-0 [&>div]:border-t">
              <JobsTable
                rows={history}
                columns={["jobNumber", "receivedAt", "brandModel", "technician", "status", "deliveredAt"]}
                actions="full"
                pageSize={10}
                emptyState={
                  <EmptyState
                    icon={ClipboardList}
                    title="No service history"
                    description="This customer has not brought in any devices yet."
                    action={
                      <Button asChild>
                        <Link href={`/service/new?customer=${customer.id}`}>
                          <FilePlus /> Create service job
                        </Link>
                      </Button>
                    }
                  />
                }
              />
            </CardContent>
          </Card>
        </div>
      </div>

      <CustomerFormDialog key={editKey} open={editOpen} onOpenChange={setEditOpen} customer={customer} />
      <DeleteCustomerDialog
        customer={customer}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onDeleted={() => router.replace("/customers")}
      />
    </>
  );
}
