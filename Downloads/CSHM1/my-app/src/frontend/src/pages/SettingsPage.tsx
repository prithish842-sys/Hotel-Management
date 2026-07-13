/**
 * Settings page — hotel configuration.
 *
 * Loads HotelSettings via settingsApi.get(), lets the front-desk user edit
 * three logical sections (Hotel Info, Tax, Invoice), and persists changes
 * via settingsApi.save(). On success, an emerald accent confirmation banner
 * appears. Borderless cards with subtle shadow on hover only.
 */

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { settingsApi } from "@/services/api";
import type { HotelSettings } from "@/types/domain";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Building2,
  Check,
  Percent,
  ReceiptText,
  RefreshCw,
  Save,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";

// ---------------------------------------------------------------------------
// Form model — mirrors HotelSettings but every field is a string for input
// control. taxRate is parsed back to a number on save.
// ---------------------------------------------------------------------------

interface SettingsForm {
  hotelName: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
  taxRate: string;
  invoicePrefix: string;
  invoiceFooter: string;
}

const EMPTY_FORM: SettingsForm = {
  hotelName: "",
  address: "",
  phone: "",
  email: "",
  currency: "INR",
  taxRate: "",
  invoicePrefix: "",
  invoiceFooter: "",
};

function toForm(s: HotelSettings): SettingsForm {
  return {
    hotelName: s.hotelName,
    address: s.address,
    phone: s.phone,
    email: s.email,
    currency: s.currency,
    taxRate: String(s.taxRate),
    invoicePrefix: s.invoicePrefix,
    invoiceFooter: s.invoiceFooter,
  };
}

// ---------------------------------------------------------------------------
// Validation — runs on blur and on submit. Returns a map of field -> message.
// ---------------------------------------------------------------------------

type FieldErrors = Partial<Record<keyof SettingsForm, string>>;

function validateField(
  field: keyof SettingsForm,
  value: string,
): string | null {
  const trimmed = value.trim();
  switch (field) {
    case "hotelName":
      if (!trimmed) return "Hotel name is required.";
      if (trimmed.length > 80) return "Keep the name under 80 characters.";
      return null;
    case "address":
      if (!trimmed) return "Address is required.";
      return null;
    case "phone":
      if (!trimmed) return "Phone number is required.";
      if (!/^[+\d][\d\s().-]{6,}$/.test(trimmed))
        return "Enter a valid phone number.";
      return null;
    case "email":
      if (!trimmed) return "Email is required.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed))
        return "Enter a valid email address.";
      return null;
    case "currency":
      if (!trimmed) return "Currency code is required.";
      if (trimmed.length !== 3)
        return "Use a 3-letter currency code (e.g. INR).";
      return null;
    case "taxRate": {
      if (!trimmed) return "Tax rate is required.";
      const n = Number(trimmed);
      if (Number.isNaN(n)) return "Tax rate must be a number.";
      if (n < 0 || n > 100) return "Tax rate must be between 0 and 100.";
      return null;
    }
    case "invoicePrefix":
      if (!trimmed) return "Invoice prefix is required.";
      return null;
    case "invoiceFooter":
      // Optional field — no validation.
      return null;
    default:
      return null;
  }
}

function validateAll(form: SettingsForm): FieldErrors {
  const errors: FieldErrors = {};
  for (const field of Object.keys(form) as (keyof SettingsForm)[]) {
    const msg = validateField(field, form[field]);
    if (msg) errors[field] = msg;
  }
  return errors;
}

// ---------------------------------------------------------------------------
// Section config — drives the three logical sections declaratively.
// ---------------------------------------------------------------------------

interface FieldConfig {
  key: keyof SettingsForm;
  label: string;
  placeholder: string;
  hint?: string;
  type?: "text" | "email" | "tel" | "number" | "textarea";
  autoComplete?: string;
  inputMode?: "text" | "email" | "tel" | "decimal";
}

interface SectionConfig {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  icon: typeof Building2;
  fields: FieldConfig[];
}

const SECTIONS: SectionConfig[] = [
  {
    id: "hotel-info",
    eyebrow: "Property",
    title: "Hotel information",
    description: "Primary contact details shown on invoices and receipts.",
    icon: Building2,
    fields: [
      {
        key: "hotelName",
        label: "Hotel name",
        placeholder: "Grand Boulevard Hotel",
        autoComplete: "organization",
      },
      {
        key: "address",
        label: "Street address",
        placeholder: "1 Grand Boulevard, Metropolis",
        autoComplete: "street-address",
      },
      {
        key: "phone",
        label: "Phone",
        placeholder: "+1 555 1000",
        type: "tel",
        inputMode: "tel",
        autoComplete: "tel",
      },
      {
        key: "email",
        label: "Email",
        placeholder: "frontdesk@hotel.com",
        type: "email",
        inputMode: "email",
        autoComplete: "email",
      },
    ],
  },
  {
    id: "tax",
    eyebrow: "Finance",
    title: "Tax configuration",
    description: "Applied to room nights and POS charges on every invoice.",
    icon: Percent,
    fields: [
      {
        key: "currency",
        label: "Currency code",
        placeholder: "INR",
        hint: "ISO 4217 — three letters.",
        autoComplete: "off",
      },
      {
        key: "taxRate",
        label: "Tax rate",
        placeholder: "12.5",
        hint: "Percentage applied to the net subtotal.",
        type: "number",
        inputMode: "decimal",
        autoComplete: "off",
      },
    ],
  },
  {
    id: "invoice",
    eyebrow: "Billing",
    title: "Invoice configuration",
    description: "Numbering prefix and footer note printed on every invoice.",
    icon: ReceiptText,
    fields: [
      {
        key: "invoicePrefix",
        label: "Invoice prefix",
        placeholder: "HPMS-2026-",
        hint: "Sequential numbers append to this prefix.",
        autoComplete: "off",
      },
      {
        key: "invoiceFooter",
        label: "Invoice footer note",
        placeholder: "Thank you for staying with us.",
        type: "textarea",
        hint: "Optional. Printed at the bottom of every invoice.",
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function SettingsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading, isError, refetch, isFetching } =
    useQuery<HotelSettings>({
      queryKey: ["settings"],
      queryFn: () => settingsApi.get(),
    });

  const [form, setForm] = useState<SettingsForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<
    Partial<Record<keyof SettingsForm, boolean>>
  >({});
  const [savedAt, setSavedAt] = useState<number | null>(null);

  // Hydrate the form once the query resolves. Re-hydrate if the server data
  // changes (e.g. after a successful save invalidation).
  useEffect(() => {
    if (data) setForm(toForm(data));
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: (payload: Partial<HotelSettings>) => settingsApi.save(payload),
    onSuccess: (saved) => {
      setForm(toForm(saved));
      setErrors({});
      setTouched({});
      setSavedAt(Date.now());
      queryClient.setQueryData(["settings"], saved);
    },
  });

  const dirty = data
    ? JSON.stringify(toForm(data)) !== JSON.stringify(form)
    : false;

  function handleChange(field: keyof SettingsForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
    // Re-validate on change only if the field was already touched.
    if (touched[field]) {
      const msg = validateField(field, value);
      setErrors((prev) => {
        const next = { ...prev };
        if (msg) next[field] = msg;
        else delete next[field];
        return next;
      });
    }
    // Clear the success banner as soon as the user edits again.
    if (savedAt !== null) setSavedAt(null);
  }

  function handleBlur(field: keyof SettingsForm) {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const msg = validateField(field, form[field]);
    setErrors((prev) => {
      const next = { ...prev };
      if (msg) next[field] = msg;
      else delete next[field];
      return next;
    });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Touch every field so all errors surface at once.
    const allTouched: Partial<Record<keyof SettingsForm, boolean>> = {};
    for (const k of Object.keys(form) as (keyof SettingsForm)[]) {
      allTouched[k] = true;
    }
    setTouched(allTouched);
    const nextErrors = validateAll(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const payload: Partial<HotelSettings> = {
      hotelName: form.hotelName.trim(),
      address: form.address.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      currency: form.currency.trim().toUpperCase(),
      taxRate: Number(form.taxRate),
      invoicePrefix: form.invoicePrefix.trim(),
      invoiceFooter: form.invoiceFooter.trim(),
    };
    saveMutation.mutate(payload);
  }

  const showSaved = savedAt !== null && !dirty;
  const isSaving = saveMutation.isPending;

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Page header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col gap-2"
      >
        <span className="eyebrow text-accent/80">Configuration</span>
        <h1 className="font-display text-2xl font-semibold tracking-wide text-foreground sm:text-3xl">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground">
          Configure property details, tax, and invoicing.
        </p>
      </motion.div>

      {/* Success confirmation — emerald accent */}
      {showSaved && (
        <motion.output
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          aria-live="polite"
          className="mt-6 flex items-center gap-3 rounded-lg border border-[oklch(var(--emerald)/0.4)] bg-[oklch(var(--emerald-soft))] px-4 py-3"
          data-ocid="settings.success_state"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[oklch(var(--emerald))] text-[oklch(var(--success-foreground))]">
            <Check className="h-4 w-4" strokeWidth={2.5} />
          </span>
          <div className="min-w-0">
            <p className="font-display text-sm font-semibold text-[oklch(var(--emerald-deep))]">
              Settings saved
            </p>
            <p className="text-xs text-[oklch(var(--emerald-deep))]/80">
              Your changes are live across the property.
            </p>
          </div>
        </motion.output>
      )}

      {/* Error state — load failure */}
      {isError && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          role="alert"
          className="mt-6 flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3"
          data-ocid="settings.error_state"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          <div className="min-w-0 flex-1">
            <p className="font-display text-sm font-semibold text-destructive">
              Couldn't load settings
            </p>
            <p className="text-xs text-muted-foreground">
              The configuration service didn't respond. Try again.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            data-ocid="settings.retry_button"
          >
            <RefreshCw
              className={isFetching ? "h-4 w-4 animate-spin" : "h-4 w-4"}
            />
            Retry
          </Button>
        </motion.div>
      )}

      {/* Loading skeleton */}
      {isLoading && (
        <div
          className="mt-8 flex flex-col gap-6"
          data-ocid="settings.loading_state"
        >
          {SECTIONS.map((section) => (
            <div
              key={section.id}
              className="rounded-xl border border-border bg-card px-6 py-6"
            >
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-3 w-72" />
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {section.fields.map((f) => (
                  <div key={f.key} className="flex flex-col gap-2">
                    <Skeleton className="h-3.5 w-24" />
                    <Skeleton className="h-9 w-full" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Settings form */}
      {!isLoading && !isError && (
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 flex flex-col gap-6"
        >
          {SECTIONS.map((section, sIdx) => {
            const Icon = section.icon;
            return (
              <motion.section
                key={section.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: sIdx * 0.06 }}
              >
                <Card className="border-border bg-card shadow-none transition-luxe hover:shadow-subtle">
                  <CardContent className="flex flex-col gap-6">
                    {/* Section header */}
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <div className="flex flex-col gap-1">
                        <span className="eyebrow">{section.eyebrow}</span>
                        <h2 className="font-display text-base font-semibold tracking-wide text-foreground">
                          {section.title}
                        </h2>
                        <p className="text-xs text-muted-foreground">
                          {section.description}
                        </p>
                      </div>
                    </div>

                    {/* Fields */}
                    <div className="grid gap-5 sm:grid-cols-2">
                      {section.fields.map((f) => {
                        const id = `settings.${f.key}`;
                        const err = errors[f.key];
                        const isTouched = touched[f.key];
                        const showErr = isTouched && err;
                        const isTextarea = f.type === "textarea";
                        return (
                          <div
                            key={f.key}
                            className={
                              isTextarea
                                ? "sm:col-span-2"
                                : "flex flex-col gap-2"
                            }
                          >
                            <Label htmlFor={id} className="text-foreground">
                              {f.label}
                            </Label>
                            {isTextarea ? (
                              <Textarea
                                id={id}
                                value={form[f.key]}
                                placeholder={f.placeholder}
                                onChange={(e) =>
                                  handleChange(f.key, e.target.value)
                                }
                                onBlur={() => handleBlur(f.key)}
                                aria-invalid={showErr ? true : undefined}
                                data-ocid={`${f.key}.textarea`}
                                className={showErr ? "border-destructive" : ""}
                                rows={3}
                              />
                            ) : (
                              <Input
                                id={id}
                                type={f.type ?? "text"}
                                inputMode={f.inputMode}
                                autoComplete={f.autoComplete ?? "off"}
                                value={form[f.key]}
                                placeholder={f.placeholder}
                                onChange={(e) =>
                                  handleChange(f.key, e.target.value)
                                }
                                onBlur={() => handleBlur(f.key)}
                                aria-invalid={showErr ? true : undefined}
                                data-ocid={`${f.key}.input`}
                                className={showErr ? "border-destructive" : ""}
                              />
                            )}
                            {showErr ? (
                              <p
                                className="text-xs text-destructive"
                                data-ocid={`${f.key}.field_error`}
                                role="alert"
                              >
                                {err}
                              </p>
                            ) : f.hint ? (
                              <p className="text-xs text-muted-foreground">
                                {f.hint}
                              </p>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </motion.section>
            );
          })}

          {/* Sticky action bar */}
          <div className="sticky bottom-4 z-10 flex items-center justify-between gap-4 rounded-xl border border-border bg-card/95 px-5 py-3.5 shadow-subtle backdrop-blur supports-[backdrop-filter]:bg-card/80">
            <p className="text-xs text-muted-foreground">
              {dirty
                ? "Unsaved changes — review and save to apply."
                : "All changes saved."}
            </p>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  if (data) setForm(toForm(data));
                  setErrors({});
                  setTouched({});
                  setSavedAt(null);
                }}
                disabled={!dirty || isSaving}
                data-ocid="settings.reset_button"
              >
                Discard
              </Button>
              <Button
                type="submit"
                disabled={!dirty || isSaving}
                data-ocid="settings.save_button"
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Saving
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save changes
                  </>
                )}
              </Button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
