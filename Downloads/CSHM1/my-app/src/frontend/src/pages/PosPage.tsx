/**
 * POS (Point of Sale) page — post charges to in-house guest folios.
 *
 * Single-page form: select an in-house room (from active bookings), pick a
 * department, enter an amount + description, and post the charge via
 * chargesApi.add(). Recent charges for the selected room are listed below
 * the form. A success confirmation with the emerald accent appears after a
 * charge is posted.
 */

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { bookingsApi, chargesApi } from "@/services/api";
import {
  type Booking,
  DEPARTMENT_LABELS,
  type Department,
  type POSCharge,
} from "@/types/domain";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Receipt,
  Sparkles,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";

// Departments available for POS posting (excludes "room" — that's nightly rate).
const POS_DEPARTMENTS: Department[] = ["restaurant", "bar", "spa", "laundry"];

/** Format a numeric amount as INR currency. */
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

/** Format an ISO timestamp as a short relative-ish date/time string. */
function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function PosPage() {
  // --- Data state ---
  const [activeBookings, setActiveBookings] = useState<Booking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState<string | null>(null);

  const [charges, setCharges] = useState<POSCharge[]>([]);
  const [chargesLoading, setChargesLoading] = useState(false);

  // --- Form state ---
  const [selectedBookingId, setSelectedBookingId] = useState<string>("");
  const [department, setDepartment] = useState<Department>("bar");
  const [amount, setAmount] = useState<string>("");
  const [description, setDescription] = useState<string>("");

  // --- Submission state ---
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [lastPosted, setLastPosted] = useState<POSCharge | null>(null);

  // --- Load active bookings on mount ---
  useEffect(() => {
    let active = true;
    setBookingsLoading(true);
    bookingsApi
      .getActive()
      .then((bookings) => {
        if (!active) return;
        // Sort by room number for a stable, scannable dropdown.
        const sorted = [...bookings].sort((a, b) =>
          a.roomId.localeCompare(b.roomId),
        );
        setActiveBookings(sorted);
        if (sorted.length > 0) {
          setSelectedBookingId(sorted[0].id);
        }
      })
      .catch((err: unknown) => {
        if (!active) return;
        setBookingsError(
          err instanceof Error ? err.message : "Failed to load in-house rooms.",
        );
      })
      .finally(() => {
        if (active) setBookingsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // --- Load charges when the selected booking changes ---
  useEffect(() => {
    if (!selectedBookingId) {
      setCharges([]);
      return;
    }
    let active = true;
    setChargesLoading(true);
    chargesApi
      .getForBooking(selectedBookingId)
      .then((list) => {
        if (!active) return;
        // Newest first.
        setCharges(
          [...list].sort(
            (a, b) =>
              new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
          ),
        );
      })
      .catch(() => {
        if (!active) return;
        setCharges([]);
      })
      .finally(() => {
        if (active) setChargesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedBookingId]);

  // --- Derived: room number lookup for the selected booking ---
  const selectedBooking = useMemo(
    () => activeBookings.find((b) => b.id === selectedBookingId) ?? null,
    [activeBookings, selectedBookingId],
  );

  // --- Form validation ---
  const amountNum = Number.parseFloat(amount);
  const isAmountValid = !Number.isNaN(amountNum) && amountNum > 0;
  const isDescriptionValid = description.trim().length > 0;
  const canSubmit =
    !!selectedBookingId && isAmountValid && isDescriptionValid && !submitting;

  // --- Submit handler ---
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBookingId || !isAmountValid || !isDescriptionValid) return;
    setSubmitting(true);
    setSubmitError(null);
    setLastPosted(null);
    try {
      const posted = await chargesApi.add({
        bookingId: selectedBookingId,
        department,
        amount: Math.round(amountNum * 100) / 100,
        description: description.trim(),
      });
      setLastPosted(posted);
      // Prepend the new charge to the list.
      setCharges((prev) => [posted, ...prev]);
      // Reset the entry fields but keep room + department for fast repeat posting.
      setAmount("");
      setDescription("");
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to post charge.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  // --- Empty-state for no active bookings ---
  if (!bookingsLoading && !bookingsError && activeBookings.length === 0) {
    return (
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <PageHeader />
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="mt-8"
        >
          <Card className="border-border bg-card">
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-muted">
                <Receipt className="h-8 w-8 text-muted-foreground" />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-foreground">
                  No in-house guests
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Charges can only be posted to active bookings. Check in a
                  guest first, then return here to post POS charges to their
                  folio.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <PageHeader />

      {/* Loading state for initial bookings fetch */}
      {bookingsLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-8 flex items-center gap-3 text-muted-foreground"
          data-ocid="pos.loading_state"
        >
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="font-mono text-xs uppercase tracking-[0.2em]">
            Loading in-house rooms
          </span>
        </motion.div>
      )}

      {/* Error state for initial bookings fetch */}
      {bookingsError && !bookingsLoading && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4"
          data-ocid="pos.error_state"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
          <div>
            <p className="text-sm font-medium text-foreground">
              Couldn't load in-house rooms
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {bookingsError}
            </p>
          </div>
        </motion.div>
      )}

      {/* Main two-column layout: form + recent charges */}
      {!bookingsLoading && !bookingsError && (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          {/* === Charge form === */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
          >
            <Card className="border-0 bg-card shadow-none transition-smooth hover:shadow-subtle">
              <CardContent className="flex flex-col gap-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-muted">
                    <Receipt className="h-4 w-4 text-muted-foreground" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-semibold text-foreground">
                      Post a charge
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Charges post instantly to the guest folio.
                    </p>
                  </div>
                </div>

                <form
                  onSubmit={handleSubmit}
                  className="flex flex-col gap-5"
                  noValidate
                >
                  {/* Room number */}
                  <div className="flex flex-col gap-2">
                    <Label
                      htmlFor="pos-room"
                      className="eyebrow text-muted-foreground"
                    >
                      Room
                    </Label>
                    <Select
                      value={selectedBookingId}
                      onValueChange={(v) => {
                        setSelectedBookingId(v);
                        setLastPosted(null);
                      }}
                    >
                      <SelectTrigger
                        id="pos-room"
                        className="w-full"
                        data-ocid="pos.select.room"
                      >
                        <SelectValue placeholder="Select a room" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeBookings.map((b) => (
                          <SelectItem
                            key={b.id}
                            value={b.id}
                            data-ocid={`pos.select.room.item.${b.roomId}`}
                          >
                            Room {b.roomId.replace("r-", "")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Department */}
                  <div className="flex flex-col gap-2">
                    <Label
                      htmlFor="pos-department"
                      className="eyebrow text-muted-foreground"
                    >
                      Department
                    </Label>
                    <Select
                      value={department}
                      onValueChange={(v) => setDepartment(v as Department)}
                    >
                      <SelectTrigger
                        id="pos-department"
                        className="w-full"
                        data-ocid="pos.select.department"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {POS_DEPARTMENTS.map((d) => (
                          <SelectItem
                            key={d}
                            value={d}
                            data-ocid={`pos.select.department.item.${d}`}
                          >
                            {DEPARTMENT_LABELS[d]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Amount */}
                  <div className="flex flex-col gap-2">
                    <Label
                      htmlFor="pos-amount"
                      className="eyebrow text-muted-foreground"
                    >
                      Amount
                    </Label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-mono text-sm text-muted-foreground">
                        ₹
                      </span>
                      <Input
                        id="pos-amount"
                        type="number"
                        inputMode="decimal"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="pl-7"
                        aria-invalid={
                          amount.length > 0 && !isAmountValid ? true : undefined
                        }
                        data-ocid="pos.input.amount"
                      />
                    </div>
                    {amount.length > 0 && !isAmountValid && (
                      <p
                        className="text-xs text-destructive"
                        data-ocid="pos.amount.field_error"
                      >
                        Enter an amount greater than zero.
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  <div className="flex flex-col gap-2">
                    <Label
                      htmlFor="pos-description"
                      className="eyebrow text-muted-foreground"
                    >
                      Description
                    </Label>
                    <Input
                      id="pos-description"
                      type="text"
                      placeholder="e.g. Cocktail selection"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      aria-invalid={
                        description.length > 0 && !isDescriptionValid
                          ? true
                          : undefined
                      }
                      data-ocid="pos.input.description"
                    />
                    {description.length > 0 && !isDescriptionValid && (
                      <p
                        className="text-xs text-destructive"
                        data-ocid="pos.description.field_error"
                      >
                        Add a short description of the charge.
                      </p>
                    )}
                  </div>

                  {/* Submit error */}
                  {submitError && (
                    <div
                      className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3"
                      data-ocid="pos.submit.error_state"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                      <p className="text-sm text-destructive">{submitError}</p>
                    </div>
                  )}

                  {/* Submit */}
                  <Button
                    type="submit"
                    disabled={!canSubmit}
                    className="w-full"
                    data-ocid="pos.submit_button"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Posting…
                      </>
                    ) : (
                      <>Post charge</>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          {/* === Recent charges for selected room === */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="flex flex-col gap-6"
          >
            {/* Success confirmation */}
            {lastPosted && (
              <motion.output
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="surface-emerald-soft flex items-start gap-3 rounded-lg border border-[oklch(var(--emerald)/0.3)] p-4"
                data-ocid="pos.success_state"
              >
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-semibold">
                    Charge posted to Room {lastPosted.roomNumber}
                  </p>
                  <p className="text-xs opacity-80">
                    {DEPARTMENT_LABELS[lastPosted.department]} ·{" "}
                    {formatCurrency(lastPosted.amount)} ·{" "}
                    {lastPosted.description}
                  </p>
                </div>
              </motion.output>
            )}

            {/* Charges list card */}
            <Card className="border-0 bg-card shadow-none transition-smooth hover:shadow-subtle">
              <CardContent className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-muted">
                      <Sparkles className="h-4 w-4 text-muted-foreground" />
                    </span>
                    <div>
                      <h2 className="font-display text-base font-semibold text-foreground">
                        Recent charges
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        {selectedBooking
                          ? `Room ${selectedBooking.roomId.replace("r-", "")} folio`
                          : "Select a room"}
                      </p>
                    </div>
                  </div>
                  {charges.length > 0 && (
                    <Badge variant="secondary" className="font-mono">
                      {charges.length}{" "}
                      {charges.length === 1 ? "entry" : "entries"}
                    </Badge>
                  )}
                </div>

                {/* Charges loading */}
                {chargesLoading && (
                  <div
                    className="flex items-center gap-3 py-8 text-muted-foreground"
                    data-ocid="pos.charges.loading_state"
                  >
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="font-mono text-xs uppercase tracking-[0.2em]">
                      Loading folio
                    </span>
                  </div>
                )}

                {/* Charges empty */}
                {!chargesLoading && charges.length === 0 && (
                  <div
                    className="flex flex-col items-center gap-3 py-10 text-center"
                    data-ocid="pos.charges.empty_state"
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-muted">
                      <Receipt className="h-5 w-5 text-muted-foreground" />
                    </span>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        No charges posted yet
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Charges posted via the form will appear here.
                      </p>
                    </div>
                  </div>
                )}

                {/* Charges list */}
                {!chargesLoading && charges.length > 0 && (
                  <ul className="flex flex-col divide-y divide-border">
                    {charges.map((c, idx) => (
                      <li
                        key={c.id}
                        className="flex items-start justify-between gap-4 py-3.5"
                        data-ocid={`pos.charges.item.${idx + 1}`}
                      >
                        <div className="flex min-w-0 flex-col gap-1">
                          <p className="truncate text-sm font-medium text-foreground">
                            {c.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <Badge
                              variant="outline"
                              className="font-mono text-[0.625rem] uppercase tracking-wider"
                            >
                              {DEPARTMENT_LABELS[c.department]}
                            </Badge>
                            <span className="font-mono">
                              {formatTimestamp(c.timestamp)}
                            </span>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-foreground">
                          {formatCurrency(c.amount)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Folio total */}
                {!chargesLoading && charges.length > 0 && (
                  <div className="mt-1 flex items-center justify-between border-t border-border pt-4">
                    <span className="eyebrow text-muted-foreground">
                      Folio total
                    </span>
                    <span className="font-mono text-base font-semibold tabular-nums text-foreground">
                      {formatCurrency(
                        charges.reduce((sum, c) => sum + c.amount, 0),
                      )}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      )}
    </div>
  );
}

/** Shared page header — eyebrow + title + subtitle. */
function PageHeader() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col gap-2"
    >
      <span className="eyebrow text-accent/80">Front Office</span>
      <h1 className="font-display text-2xl font-semibold tracking-wide text-foreground sm:text-3xl">
        POS
      </h1>
      <p className="text-sm text-muted-foreground">
        Post charges to in-house guest folios by department.
      </p>
    </motion.div>
  );
}
