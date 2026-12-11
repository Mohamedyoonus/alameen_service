import { Check } from "lucide-react";

import { BusinessLogo } from "@/components/shared/business-logo";
import { ACCESSORY_OPTIONS, DEVICE_TYPE_CONFIG, STATUS_CONFIG } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { AppSettings, Customer, ServiceJob, Technician } from "@/types";
import { formatDate, formatDateTime } from "@/utils/date";

interface JobCardProps {
  job: ServiceJob;
  customer: Customer | undefined;
  technician: Technician | undefined;
  settings: AppSettings;
  receptionist: string;
  printedAt: Date;
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-1.5 border-b border-neutral-300 pb-1 text-[10px] font-semibold tracking-[0.08em] text-neutral-500 uppercase">
      {children}
    </h3>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="grid grid-cols-[34mm_1fr] gap-2 py-[1.2mm]">
      <dt className="text-neutral-500">{label}</dt>
      <dd className={cn("font-medium break-words", !value && "font-normal text-neutral-400")}>{value || "—"}</dd>
    </div>
  );
}

/**
 * A4 service receipt. Uses fixed neutral colors (not theme tokens) so it
 * prints the same in light and dark mode.
 */
export function JobCard({ job, customer, technician, settings, receptionist, printedAt }: JobCardProps) {
  const { business, jobCard } = settings;
  const dateFormat = settings.preferences.dateFormat;
  const device = DEVICE_TYPE_CONFIG[job.device.type];
  const terms = jobCard.terms
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const extraAccessories = job.device.accessories.filter((item) => !ACCESSORY_OPTIONS.includes(item));
  const contact = [business.phone, business.email, business.website].filter(Boolean).join("  ·  ");

  return (
    <article
      className="mx-auto flex min-h-[297mm] w-[210mm] flex-col bg-white p-[12mm] text-[11.5px] leading-snug text-neutral-900 shadow-lg ring-1 ring-black/5 [color-scheme:light] print:min-h-[295mm] print:shadow-none print:ring-0"
      aria-label={`Job card ${job.jobNumber}`}
    >
      {/* Header */}
      <header className="flex items-start justify-between gap-6 border-b-2 border-[#155dfc] pb-4">
        <div className="flex items-start gap-3">
          <BusinessLogo logo={business.logo} name={business.name} className="size-14 rounded-lg bg-[#155dfc] text-lg text-white" />
          <div className="space-y-0.5">
            <p className="text-[18px] leading-tight font-bold">{business.name}</p>
            {business.tagline ? <p className="text-neutral-600">{business.tagline}</p> : null}
            <p className="text-neutral-600">{business.address}</p>
            {contact ? <p className="text-neutral-600">{contact}</p> : null}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[10px] font-semibold tracking-[0.12em] text-[#155dfc] uppercase">Service Job Card</p>
          <p className="mt-1 font-mono text-[20px] leading-tight font-bold">{job.jobNumber}</p>
          <p className="mt-1 text-neutral-600">Received: {formatDateTime(job.receivedAt, dateFormat)}</p>
          <p className="text-neutral-600">Status: {STATUS_CONFIG[job.status].label}</p>
        </div>
      </header>

      {/* Customer & device */}
      <section className="mt-5 grid grid-cols-2 gap-6">
        <div>
          <SectionTitle>Customer details</SectionTitle>
          <dl>
            <Row label="Name" value={customer?.name} />
            <Row label="Customer ID" value={customer?.id} />
            <Row label="Mobile" value={customer?.mobile} />
            <Row label="Email" value={customer?.email} />
            <Row label="Address" value={customer?.address} />
          </dl>
        </div>
        <div>
          <SectionTitle>Device details</SectionTitle>
          <dl>
            <Row label="Device type" value={device.label} />
            <Row label="Brand" value={job.device.brand} />
            <Row label="Model" value={job.device.model} />
            <Row label="Serial number" value={job.device.serialNumber} />
            {jobCard.showTechnician ? <Row label="Technician" value={technician?.name ?? "To be assigned"} /> : null}
          </dl>
        </div>
      </section>

      {/* Complaint */}
      <section className="mt-5">
        <SectionTitle>Customer complaint</SectionTitle>
        <p className="min-h-[16mm] rounded border border-neutral-300 bg-neutral-50 p-2.5 whitespace-pre-line">{job.complaint}</p>
      </section>

      {/* Accessories & condition */}
      <section className="mt-5 grid grid-cols-2 gap-6">
        <div>
          <SectionTitle>Accessories received</SectionTitle>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
            {ACCESSORY_OPTIONS.map((item) => {
              const received = job.device.accessories.includes(item);
              return (
                <li key={item} className={cn("flex items-center gap-1.5", !received && "text-neutral-400")}>
                  <span
                    className={cn(
                      "flex size-3 shrink-0 items-center justify-center rounded-[2px] border",
                      received ? "border-neutral-800 bg-neutral-800 text-white" : "border-neutral-300",
                    )}
                  >
                    {received ? <Check className="size-2.5" strokeWidth={3.5} /> : null}
                  </span>
                  {item}
                </li>
              );
            })}
          </ul>
          {job.device.otherAccessories || extraAccessories.length ? (
            <p className="mt-1.5">
              <span className="text-neutral-500">Other: </span>
              {[...extraAccessories, job.device.otherAccessories].filter(Boolean).join(", ")}
            </p>
          ) : null}
        </div>
        <div>
          <SectionTitle>Initial physical condition</SectionTitle>
          <dl>
            <Row label="Condition" value={job.deviceCondition} />
            <Row label="Physical damage" value={job.physicalDamage || "None recorded"} />
            <Row label="Notes" value={job.additionalNotes} />
          </dl>
        </div>
      </section>

      {/* Terms */}
      {terms.length ? (
        <section className="mt-5">
          <SectionTitle>Terms and conditions</SectionTitle>
          <ol className="list-decimal space-y-0.5 pl-4 text-[10px] text-neutral-600">
            {terms.map((term, index) => (
              <li key={index}>{term}</li>
            ))}
          </ol>
        </section>
      ) : null}

      {/* Signatures */}
      <section className="mt-auto grid grid-cols-2 gap-12 pt-10">
        <div>
          <div className="h-12 border-b border-neutral-400" />
          <p className="mt-1.5 font-medium">Customer signature</p>
          <p className="text-[10px] text-neutral-500">
            I agree to the terms above. Name: {customer?.name ?? "____________"} · Date: ____________
          </p>
        </div>
        <div>
          <div className="h-12 border-b border-neutral-400" />
          <p className="mt-1.5 font-medium">Receptionist signature</p>
          <p className="text-[10px] text-neutral-500">
            Received by: {receptionist} · Date: {formatDate(job.receivedAt, dateFormat)}
          </p>
        </div>
      </section>

      <footer className="mt-6 flex items-end justify-between gap-4 border-t border-neutral-300 pt-3 text-[10px] text-neutral-500">
        <p className="max-w-[120mm]">{jobCard.footerNote}</p>
        <p className="shrink-0 text-right">
          {job.jobNumber} · Printed {formatDateTime(printedAt, dateFormat)}
        </p>
      </footer>
    </article>
  );
}
