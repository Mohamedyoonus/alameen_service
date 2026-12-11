"use client";

import { ArrowRight, ClipboardList } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/shared/empty-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useDateFormat } from "@/hooks/use-date-format";
import type { JobRow } from "@/types";

export function RecentJobs({ rows }: { rows: JobRow[] }) {
  const fmt = useDateFormat();
  const recent = rows.slice(0, 6);

  return (
    <Card className="gap-0 pb-0 lg:col-span-2">
      <CardHeader className="pb-4">
        <CardTitle>Recent service jobs</CardTitle>
        <CardDescription>Latest devices checked in at the front desk</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/service">
              View all <ArrowRight />
            </Link>
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="px-0">
        {recent.length === 0 ? (
          <EmptyState icon={ClipboardList} title="No service jobs yet" description="New jobs will appear here." />
        ) : (
          <Table>
            <TableHeader className="bg-muted/40">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 text-xs text-muted-foreground">Job No.</TableHead>
                <TableHead className="hidden px-4 text-xs text-muted-foreground sm:table-cell">Customer</TableHead>
                <TableHead className="hidden px-4 text-xs text-muted-foreground lg:table-cell">Device</TableHead>
                <TableHead className="hidden px-4 text-xs text-muted-foreground 2xl:table-cell">Technician</TableHead>
                <TableHead className="px-4 text-right text-xs text-muted-foreground">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recent.map((job) => (
                <TableRow key={job.id}>
                  <TableCell className="px-4 py-3">
                    <Link href={`/service/${job.id}`} className="font-medium text-primary hover:underline">
                      {job.jobNumber}
                    </Link>
                    <p className="text-xs text-muted-foreground">
                      <span className="sm:hidden">{job.customerName} · </span>
                      {fmt.date(job.receivedAt)}
                    </p>
                  </TableCell>
                  <TableCell className="hidden px-4 py-3 sm:table-cell">
                    <p className="max-w-40 truncate font-medium">{job.customerName}</p>
                    <p className="text-xs text-muted-foreground">{job.customerMobile}</p>
                  </TableCell>
                  <TableCell className="hidden px-4 py-3 lg:table-cell">
                    <p className="max-w-48 truncate">{job.deviceLabel}</p>
                  </TableCell>
                  <TableCell className="hidden px-4 py-3 2xl:table-cell">
                    {job.technicianName ?? <span className="text-muted-foreground italic">Unassigned</span>}
                  </TableCell>
                  <TableCell className="px-4 py-3 text-right">
                    <StatusBadge status={job.status} short />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
