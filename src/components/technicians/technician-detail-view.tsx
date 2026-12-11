"use client";

import { ArrowLeft, CalendarDays, Gauge, Hash, Mail, MapPin, Pencil, Phone, Power, SearchX, Timer, Wrench } from "lucide-react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { DetailItem } from "@/components/shared/detail-item";
import { EmptyState } from "@/components/shared/empty-state";
import { EntityAvatar } from "@/components/shared/entity-avatar";
import { StatCard } from "@/components/shared/stat-card";
import { JobsTable } from "@/components/service/jobs-table";
import { TechnicianFormDialog } from "@/components/technicians/technician-form-dialog";
import { TechnicianStatusDialog } from "@/components/technicians/technician-status-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useJobRows, useTechnician } from "@/hooks/use-db";
import { useDateFormat } from "@/hooks/use-date-format";
import { STATUS_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { averageOf, countByStatus, getRepairDays } from "@/utils/metrics";

export function TechnicianDetailView() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const technician = useTechnician(id);
  const allRows = useJobRows();
  const fmt = useDateFormat();
  const [tab, setTab] = useState(searchParams.get("tab") === "completed" ? "completed" : "assigned");
  const [editOpen, setEditOpen] = useState(false);
  const [editKey, setEditKey] = useState(0);
  const [toggleOpen, setToggleOpen] = useState(false);

  const jobs = useMemo(() => allRows.filter((job) => job.technicianId === id), [allRows, id]);
  const assigned = useMemo(() => jobs.filter((job) => job.status !== "delivered"), [jobs]);
  const completed = useMemo(() => jobs.filter((job) => job.status === "ready" || job.status === "delivered"), [jobs]);
  const counts = countByStatus(jobs);
  const averageRepair = averageOf(jobs.map(getRepairDays));
  const completionRate = jobs.length ? Math.round(((counts.ready + counts.delivered) / jobs.length) * 100) : 0;

  if (!technician) {
    return (
      <div className="rounded-xl bg-card ring-1 ring-foreground/10">
        <EmptyState
          icon={SearchX}
          title="Technician not found"
          description="The link may be incorrect."
          action={
            <Button asChild>
              <Link href="/technicians">
                <ArrowLeft /> Back to technicians
              </Link>
            </Button>
          }
        />
      </div>
    );
  }

  const active = technician.status === "active";

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <Card className="self-start">
          <CardContent className="space-y-5">
            <div className="flex flex-col items-center gap-3 text-center">
              <EntityAvatar name={technician.name} className="size-16 [&_*]:text-lg" muted={!active} />
              <div className="space-y-1">
                <h2 className="text-lg font-semibold">{technician.name}</h2>
                <p className="text-sm text-muted-foreground">{technician.specialization}</p>
                <Badge variant="secondary" className={cn(active ? "bg-success/10 text-success" : "text-muted-foreground")}>
                  {active ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setEditKey((key) => key + 1);
                  setEditOpen(true);
                }}
              >
                <Pencil /> Edit
              </Button>
              <Button variant="outline" onClick={() => setToggleOpen(true)}>
                <Power /> {active ? "Deactivate" : "Activate"}
              </Button>
            </div>
            <Separator />
            <dl className="space-y-4">
              <DetailItem icon={Hash} label="Technician ID" value={technician.id} />
              <DetailItem icon={Phone} label="Mobile" value={technician.mobile} />
              <DetailItem icon={Mail} label="Email" value={technician.email} />
              <DetailItem icon={MapPin} label="Address" value={technician.address} />
              <DetailItem icon={CalendarDays} label="Joined" value={fmt.date(technician.joinedAt)} />
            </dl>
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-6">
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
            <StatCard
              label="Assigned (open)"
              value={assigned.length}
              icon={Wrench}
              iconClassName={STATUS_CONFIG.in_progress.iconClassName}
              hint={`${counts.received} received · ${counts.in_progress} in progress · ${counts.ready} ready`}
            />
            <StatCard
              label="Completed"
              value={completed.length}
              icon={STATUS_CONFIG.ready.icon}
              iconClassName={STATUS_CONFIG.ready.iconClassName}
              hint={`${counts.delivered} delivered`}
            />
            <StatCard label="Completion rate" value={`${completionRate}%`} icon={Gauge} hint={`${jobs.length} jobs in total`} />
            <StatCard
              label="Avg. repair time"
              value={averageRepair !== null ? `${averageRepair} days` : "—"}
              icon={Timer}
              hint="Receipt to ready for delivery"
            />
          </div>

          <Tabs value={tab} onValueChange={setTab} className="gap-4">
            <TabsList>
              <TabsTrigger value="assigned">Assigned jobs ({assigned.length})</TabsTrigger>
              <TabsTrigger value="completed">Completed jobs ({completed.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="assigned">
              <JobsTable
                rows={assigned}
                columns={["jobNumber", "receivedAt", "customerWithMobile", "brandModel", "status", "age"]}
                actions="pending"
                initialSorting={[{ id: "receivedAt", desc: false }]}
                emptyState={
                  <EmptyState icon={Wrench} title="No open jobs" description={`${technician.name} has no jobs in progress right now.`} />
                }
              />
            </TabsContent>
            <TabsContent value="completed">
              <JobsTable
                rows={completed}
                columns={["jobNumber", "customerWithMobile", "brandModel", "completedAt", "deliveredAt", "status"]}
                actions="completed"
                initialSorting={[{ id: "completedAt", desc: true }]}
                emptyState={
                  <EmptyState
                    icon={STATUS_CONFIG.ready.icon}
                    title="No completed jobs yet"
                    description="Jobs appear here once they are marked Ready for Delivery."
                  />
                }
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <TechnicianFormDialog key={editKey} open={editOpen} onOpenChange={setEditOpen} technician={technician} />
      <TechnicianStatusDialog technician={technician} open={toggleOpen} onOpenChange={setToggleOpen} />
    </>
  );
}
