"use client";

import { Building, Database, FileText, SlidersHorizontal, UserRound } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { BusinessSettings } from "@/components/settings/business-settings";
import { DataSettings } from "@/components/settings/data-settings";
import { JobCardSettings } from "@/components/settings/job-card-settings";
import { PreferencesSettings } from "@/components/settings/preferences-settings";
import { ProfileSettings } from "@/components/settings/profile-settings";
import { PageHeader } from "@/components/shared/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TABS = [
  { value: "business", label: "Business", icon: Building },
  { value: "job-card", label: "Job Card", icon: FileText },
  { value: "profile", label: "Profile", icon: UserRound },
  { value: "preferences", label: "Preferences", icon: SlidersHorizontal },
  { value: "data", label: "Data", icon: Database },
] as const;

type TabValue = (typeof TABS)[number]["value"];

function parseTab(value: string | null): TabValue {
  return TABS.some((tab) => tab.value === value) ? (value as TabValue) : "business";
}

export function SettingsView() {
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const [tab, setTab] = useState<TabValue>(() => parseTab(tabParam));
  const [lastParam, setLastParam] = useState(tabParam);
  if (tabParam !== lastParam) {
    setLastParam(tabParam);
    setTab(parseTab(tabParam));
  }

  function changeTab(value: string) {
    const next = parseTab(value);
    setTab(next);
    setLastParam(next);
    window.history.replaceState(null, "", `/settings?tab=${next}`);
  }

  return (
    <>
      <PageHeader description="Business details, job card layout, your profile and interface preferences." />
      <Tabs value={tab} onValueChange={changeTab} className="gap-6">
        <TabsList className="h-auto w-full justify-start overflow-x-auto sm:w-fit">
          {TABS.map((item) => (
            <TabsTrigger key={item.value} value={item.value} className="gap-1.5 px-3">
              <item.icon /> {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value="business">
          <BusinessSettings />
        </TabsContent>
        <TabsContent value="job-card">
          <JobCardSettings />
        </TabsContent>
        <TabsContent value="profile">
          <ProfileSettings />
        </TabsContent>
        <TabsContent value="preferences">
          <PreferencesSettings />
        </TabsContent>
        <TabsContent value="data">
          <DataSettings />
        </TabsContent>
      </Tabs>
    </>
  );
}
