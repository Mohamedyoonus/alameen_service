"use client";

import {
  CalendarDays,
  Eye,
  Hash,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Printer,
  RefreshCw,
  SearchX,
  StickyNote,
  Timer,
  UserCog,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMemo } from "react";

import { DetailItem } from "@/components/shared/detail-item";
import { EmptyState } from "@/components/shared/empty-state";
import { EntityAvatar } from "@/components/shared/entity-avatar";
import { StatusBadge } from "@/components/shared/status-badge";
import { ActivityFeed } from "@/components/service/activity-feed";
import { useJobActions } from "@/components/service/job-actions-provider";
import { StatusProgress } from "@/components/service/status-progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useCustomer, useJob, useJobs, useTechnician } from "@/hooks/use-db";
import { useDateFormat } from "@/hooks/use-date-format";
import { DEVICE_TYPE_CONFIG } from "@/lib/constants";
import { daysBetween, formatRelative } from "@/utils/date";
import { getDeliveredAt, getTurnaroundDays } from "@/utils/metrics";

export function JobDetailsView() {
  const { id } = useParams<{ id: string }>();
  const job = useJob(id);
  const customer = useCustomer(job?.customerId);
  const technician = useTechnician(job?.technicianId ?? undefined);
  const jobs = useJobs();
  const actions = useJobActions();
  const fmt = useDateFormat();

  const technicianLoad = useMemo(
    () => (technician ? jobs.filter((item) => item.technicianId === technician.id && item.status !== "delivered").length : 0),
    [jobs, technician],
  );
  const events = useMemo(() => (job ? [...job.events].sort((a, b) => b.at.localeCompare(a.at)) : []), [job]);
  const notes = useMemo(() => (job ? [...job.notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : []), [job]);

  if (!job) {
    return (
      <div className="rounded-xl bg-card ring-1 ring-foreground/10">
        <EmptyState
          icon={SearchX}
          title="Service job not found"
          description="It may have been removed, or the link is incorrect."
          action={
            <Button asChild>
              <Link href="/service">Back to service jobs</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const closed = job.status === "delivered";
  const deliveredAt = getDeliveredAt(job);
  const turnaround = getTurnaroundDays(job);
  const age = daysBetween(job.receivedAt, deliveredAt ?? new Date());
  const device = DEVICE_TYPE_CONFIG[job.device.type];
  const accessories = [...job.device.accessories, ...(job.device.otherAccessories ? [job.device.otherAccessories] : [])];

  return (
    <>
      {/* Overview + actions */}
      <Card>
        <CardContent className="space-y-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-xl font-semibold tracking-tight">{job.jobNumber}</h2>
                <StatusBadge status={job.status} />
              </div>
              <p className="text-sm text-muted-foreground">
                {device.label} · {job.device.brand} {job.device.model} · received {fmt.dateTime(job.receivedAt)} by the front desk
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {closed ? (
                <Button variant="outline" disabled>
                  <Pencil /> Edit Job
                </Button>
              ) : (
                <Button variant="outline" asChild>
                  <Link href={`/service/${job.id}/edit`}>
                    <Pencil /> Edit Job
                  </Link>
                </Button>
              )}
              <Button variant="outline" onClick={() => actions.assignTechnician(job)} disabled={closed}>
                <UserCog /> {job.technicianId ? "Reassign" : "Assign Technician"}
              </Button>
              <Button variant="outline" onClick={() => actions.addNote(job)}>
                <StickyNote /> Add Note
              </Button>
              <Button variant="outline" onClick={() => actions.printJobCard(job.id)}>
                <Printer /> Print Job Card
              </Button>
              <Button onClick={() => actions.updateStatus(job)} disabled={closed}>
                <RefreshCw /> Update Status
              </Button>
            </div>
          </div>

          {closed && deliveredAt ? (
            <div className="flex items-center gap-2 rounded-lg border bg-muted/40 px-3 py-2.5 text-sm text-muted-foreground">
              <Lock className="size-4 shrink-0" />
              Delivered on {fmt.dateTime(deliveredAt)}. This job is closed — details and status can no longer be changed.
            </div>
          ) : null}

          <StatusProgress job={job} dateFormat={fmt.pattern} />

          <dl className="grid gap-4 border-t pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <DetailItem icon={Hash} label="Job number" value={job.jobNumber} />
            <DetailItem icon={CalendarDays} label="Received date" value={fmt.dateTime(job.receivedAt)} />
            <DetailItem
              icon={Timer}
              label={closed ? "Turnaround" : "Time in service"}
              value={closed && turnaround !== null ? `${turnaround} days` : age === 0 ? "Received today" : `${age} day${age === 1 ? "" : "s"}`}
            />
            <DetailItem icon={Wrench} label="Assigned technician" value={technician?.name} placeholder="Not assigned" />
          </dl>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>Customer complaint</CardTitle>
              <CardDescription>Reported problem and condition at check-in</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <p className="rounded-lg bg-muted/40 p-3 text-sm leading-relaxed whitespace-pre-line">{job.complaint}</p>
              <dl className="grid gap-4 sm:grid-cols-2">
                <DetailItem label="Initial device condition" value={job.deviceCondition} />
                <DetailItem label="Physical damage" value={job.physicalDamage} placeholder="None recorded" />
                <DetailItem label="Additional notes" value={job.additionalNotes} placeholder="None" className="sm:col-span-2" />
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Device details</CardTitle>
              <CardDescription>Identification and items received</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <DetailItem icon={device.icon} label="Device type" value={device.label} />
                <DetailItem label="Brand" value={job.device.brand} />
                <DetailItem label="Model" value={job.device.model} />
                <DetailItem label="Serial number" value={job.device.serialNumber} />
              </dl>
              <div>
                <p className="mb-2 text-xs text-muted-foreground">Accessories received</p>
                {accessories.length ? (
                  <div className="flex flex-wrap gap-1.5">
                    {accessories.map((item) => (
                      <Badge key={item} variant="outline" className="h-6 px-2.5">
                        {item}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground italic">No accessories received</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Service notes</CardTitle>
              <CardDescription>Internal diagnosis and repair notes ({job.notes.length})</CardDescription>
              <CardAction>
                <Button size="sm" variant="outline" onClick={() => actions.addNote(job)}>
                  <Plus /> Add note
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent>
              {notes.length ? (
                <ul className="space-y-3">
                  {notes.map((note) => (
                    <li key={note.id} className="rounded-lg border p-3">
                      <p className="text-sm whitespace-pre-line">{note.text}</p>
                      <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                        <EntityAvatar name={note.author} className="size-5 [&_*]:text-[9px]" muted />
                        {note.author} · <time dateTime={note.createdAt} title={fmt.dateTime(note.createdAt)}>{formatRelative(note.createdAt)}</time>
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  icon={StickyNote}
                  title="No service notes yet"
                  description="Record diagnosis findings, parts ordered or customer approvals."
                  className="py-6"
                />
              )}
            </CardContent>
          </Card>
        </div>

        <div className="min-w-0 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer</CardTitle>
              {customer ? (
                <CardAction>
                  <Button size="sm" variant="ghost" asChild>
                    <Link href={`/customers/${customer.id}`}>
                      <Eye /> Profile
                    </Link>
                  </Button>
                </CardAction>
              ) : null}
            </CardHeader>
            <CardContent>
              {customer ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <EntityAvatar name={customer.name} className="size-10" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{customer.name}</p>
                      <p className="text-xs text-muted-foreground">{customer.id}</p>
                    </div>
                  </div>
                  <dl className="space-y-3">
                    <DetailItem icon={Phone} label="Mobile" value={<a href={`tel:${customer.mobile.replace(/\s/g, "")}`} className="hover:underline">{customer.mobile}</a>} />
                    <DetailItem
                      icon={Mail}
                      label="Email"
                      value={customer.email ? <a href={`mailto:${customer.email}`} className="hover:underline">{customer.email}</a> : ""}
                    />
                    <DetailItem icon={MapPin} label="Address" value={customer.address} />
                  </dl>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Customer record not found.</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Assigned technician</CardTitle>
              {!closed ? (
                <CardAction>
                  <Button size="sm" variant="ghost" onClick={() => actions.assignTechnician(job)}>
                    <UserCog /> {technician ? "Change" : "Assign"}
                  </Button>
                </CardAction>
              ) : null}
            </CardHeader>
            <CardContent>
              {technician ? (
                <div className="flex items-start gap-3">
                  <EntityAvatar name={technician.name} className="size-10" />
                  <div className="min-w-0 space-y-0.5">
                    <Link href={`/technicians/${technician.id}`} className="block truncate font-medium hover:underline">
                      {technician.name}
                    </Link>
                    <p className="text-xs text-muted-foreground">{technician.specialization}</p>
                    <p className="text-xs text-muted-foreground">
                      {technician.mobile} · {technicianLoad} active job{technicianLoad === 1 ? "" : "s"}
                    </p>
                    {technician.status === "inactive" ? (
                      <Badge variant="secondary" className="mt-1">Inactive</Badge>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">No technician has been assigned to this job yet.</p>
                  {!closed ? (
                    <Button size="sm" onClick={() => actions.assignTechnician(job)}>
                      <UserCog /> Assign technician
                    </Button>
                  ) : null}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Service history</CardTitle>
              <CardDescription>Every change made to this job</CardDescription>
            </CardHeader>
            <CardContent>
              <ActivityFeed events={events} dateFormat={fmt.pattern} />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
