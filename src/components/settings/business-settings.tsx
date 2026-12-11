"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Save, Trash, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { BusinessLogo } from "@/components/shared/business-logo";
import { TextField, TextareaField } from "@/components/shared/form-fields";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { FieldGroup } from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useSettings } from "@/hooks/use-db";
import { businessSettingsSchema, type BusinessSettingsValues } from "@/schemas/settings.schema";
import { getErrorMessage } from "@/services/api";
import { MAX_LOGO_BYTES, settingsService } from "@/services/settings.service";

const ACCEPTED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/svg+xml"];
/** Largest file accepted before resizing. */
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
/** Logos are stored at most this many pixels wide/high (plenty for print at logo size). */
const LOGO_SIZE = 256;

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read the selected file."));
    reader.readAsDataURL(file);
  });
}

/** Downscale raster logos so they fit comfortably in browser storage. */
async function prepareLogo(file: File): Promise<string> {
  if (file.type === "image/svg+xml") return readAsDataUrl(file);
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, LOGO_SIZE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not process this image.");
  context.imageSmoothingQuality = "high";
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  // WebP keeps photos small; browsers without WebP encoding fall back to PNG.
  return canvas.toDataURL("image/webp", 0.9);
}

export function BusinessSettings() {
  const settings = useSettings();
  const { business } = settings;
  const fileInput = useRef<HTMLInputElement>(null);
  const [logoPending, setLogoPending] = useState(false);

  const form = useForm<BusinessSettingsValues>({
    resolver: zodResolver(businessSettingsSchema),
    defaultValues: {
      name: business.name,
      tagline: business.tagline,
      phone: business.phone,
      email: business.email,
      address: business.address,
      website: business.website,
    },
    mode: "onTouched",
  });

  async function onSubmit(values: BusinessSettingsValues) {
    try {
      await settingsService.updateBusiness(values);
      form.reset(values);
      toast.success("Business information saved", { description: "Job cards and the sidebar now use these details." });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  }

  async function handleLogo(file: File | undefined) {
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      toast.error("Upload a PNG, JPG, WebP or SVG image.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error("The image must be smaller than 10 MB.");
      return;
    }
    setLogoPending(true);
    try {
      const dataUrl = await prepareLogo(file);
      // Data URLs are ~4/3 the byte size; keep stored logos small.
      if (dataUrl.length * 0.75 > MAX_LOGO_BYTES) {
        throw new Error(`This logo is too large to store (limit ${Math.round(MAX_LOGO_BYTES / 1024)} KB). Try a simpler image.`);
      }
      await settingsService.updateLogo(dataUrl);
      toast.success("Logo updated");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLogoPending(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function removeLogo() {
    setLogoPending(true);
    try {
      await settingsService.updateLogo(null);
      toast.success("Logo removed");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLogoPending(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <Card>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="contents">
          <CardHeader>
            <CardTitle>Business information</CardTitle>
            <CardDescription>Shown in the sidebar, on printed job cards and in exported reports.</CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup className="grid gap-5 sm:grid-cols-2">
              <TextField control={form.control} name="name" label="Business name" required />
              <TextField control={form.control} name="tagline" label="Tagline" placeholder="e.g. Laptop & Desktop Repair Specialists" />
              <TextField control={form.control} name="phone" label="Contact number" required inputMode="tel" />
              <TextField control={form.control} name="email" label="Email" type="email" />
              <TextareaField control={form.control} name="address" label="Address" required maxLength={250} className="sm:col-span-2" />
              <TextField control={form.control} name="website" label="Website" placeholder="www.example.com" className="sm:col-span-2" />
            </FieldGroup>
          </CardContent>
          <CardFooter className="justify-end gap-2 border-t">
            <Button
              type="button"
              variant="outline"
              disabled={!form.formState.isDirty || form.formState.isSubmitting}
              onClick={() => form.reset()}
            >
              Discard
            </Button>
            <Button type="submit" disabled={!form.formState.isDirty || form.formState.isSubmitting}>
              {form.formState.isSubmitting ? <Spinner /> : <Save />}
              Save changes
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card className="self-start">
        <CardHeader>
          <CardTitle>Business logo</CardTitle>
          <CardDescription>PNG, JPG, WebP or SVG. Large images are resized automatically. A square image works best.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4 rounded-lg border border-dashed p-4">
            <BusinessLogo logo={business.logo} name={business.name} className="size-16 rounded-xl" />
            <div className="min-w-0 text-sm">
              <p className="font-medium">
                {business.logo?.startsWith("data:")
                  ? "Uploaded logo"
                  : business.logo
                    ? "Logo file"
                    : "Monogram"}
              </p>
              <p className="text-muted-foreground">
                {business.logo?.startsWith("data:")
                  ? "Used on job cards, the sidebar and the sign-in page."
                  : business.logo
                    ? `Loaded from public${business.logo}. Shows a monogram if the file is missing.`
                    : "Upload your logo to brand job cards."}
              </p>
            </div>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept={ACCEPTED_TYPES.join(",")}
            className="sr-only"
            aria-label="Upload business logo"
            onChange={(event) => handleLogo(event.target.files?.[0])}
          />
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" disabled={logoPending} onClick={() => fileInput.current?.click()}>
              {logoPending ? <Spinner /> : business.logo ? <Upload /> : <ImagePlus />}
              {business.logo ? "Replace logo" : "Upload logo"}
            </Button>
            {business.logo ? (
              <Button type="button" variant="ghost" disabled={logoPending} onClick={removeLogo} aria-label="Remove logo">
                <Trash />
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
