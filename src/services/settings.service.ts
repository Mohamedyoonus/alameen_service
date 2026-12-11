import { resetDb, updateDb } from "@/lib/db";
import type { BusinessSettingsValues, JobCardSettingsValues } from "@/schemas/settings.schema";
import { mockRequest } from "@/services/api";
import type { AppSettings, UiPreferences } from "@/types";
import { sanitizePrefix } from "@/utils/ids";

export const MAX_LOGO_BYTES = 300 * 1024;

export const settingsService = {
  /** PUT /settings/business */
  updateBusiness(values: BusinessSettingsValues): Promise<AppSettings> {
    return mockRequest(() => {
      const next = updateDb((db) => ({
        ...db,
        settings: { ...db.settings, business: { ...db.settings.business, ...values } },
      }));
      return next.settings;
    });
  },

  /** PUT /settings/business/logo — `logo` is a data URL, or null to remove. */
  updateLogo(logo: string | null): Promise<AppSettings> {
    return mockRequest(() => {
      const next = updateDb((db) => ({
        ...db,
        settings: { ...db.settings, business: { ...db.settings.business, logo } },
      }));
      return next.settings;
    });
  },

  /** PUT /settings/job-card */
  updateJobCard(values: JobCardSettingsValues): Promise<AppSettings> {
    return mockRequest(() => {
      const next = updateDb((db) => ({
        ...db,
        settings: {
          ...db.settings,
          jobCard: { ...values, prefix: sanitizePrefix(values.prefix) },
        },
      }));
      return next.settings;
    });
  },

  /** PUT /settings/preferences */
  updatePreferences(values: Partial<UiPreferences>): Promise<AppSettings> {
    return mockRequest(() => {
      const next = updateDb((db) => ({
        ...db,
        settings: { ...db.settings, preferences: { ...db.settings.preferences, ...values } },
      }));
      return next.settings;
    });
  },

  /** Demo only: restore the original sample data. */
  resetDemoData(): Promise<void> {
    return mockRequest(() => resetDb());
  },
};
