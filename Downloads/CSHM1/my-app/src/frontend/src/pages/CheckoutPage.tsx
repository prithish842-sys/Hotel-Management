/**
 * Checkout page — Master Folio summary + settle & checkout.
 *
 * Lets the front-desk agent pick an active booking (guest name + room
 * number), then renders a Master Folio that separates Room Rent line
 * items (nights × nightlyRate) from POS Charges (per department). A
 * Grand Total row combines both. "Settle & Checkout" calls
 * bookingsApi.checkout(roomId) and invalidates active bookings,
 * dashboard stats, rooms, and folios so the Dashboard reflects the
 * freed room. On success, an emerald accent banner confirms the room
 * is vacant and the booking is settled.
 *
 * Design: borderless cards, subtle shadow on hover only, monochrome
 * palette with a single emerald accent for success — mirrors
 * CheckInPage / PosPage / SettingsPage.
 */

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  bookingsApi,
  chargesApi,
  dashboardApi,
  roomsApi,
  settingsApi,
} from "@/services/api";
import {
  type Booking,
  DEPARTMENT_LABELS,
  type POSCharge,
  type Room,
} from "@/types/domain";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  DoorOpen,
  Loader2,
  Receipt,
  RotateCcw,
  ScrollText,
  Sparkles,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Whole-day difference between two YYYY-MM-DD strings (checkOut - checkIn). */
function nightsBetween(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00`);
  const end = new Date(`${checkOut}T00:00:00`);
  const ms = end.getTime() - start.getTime();
  return Math.max(0, Math.round(ms / (1000 * 60 * 60 * 24)));
}

/** Format a numeric amount as currency using the hotel's currency code. */
function formatCurrency(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
  }).format(amount);
}

/** Format an ISO timestamp as a short date/time string. */
function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function CheckoutPage() {
  const queryClient = useQueryClient();
  const [selectedBookingId, setSelectedBookingId] = useState<string>("");
  const [settledRoomNumber, setSettledRoomNumber] = useState<string | null>(
    null,
  );

  // --- Active bookings ---
  const bookingsQuery = useQuery<Booking[]>({
    queryKey: ["bookings", "active"],
    queryFn: () => bookingsApi.getActive(),
  });

  // --- Rooms (resolve roomId -> number for the dropdown) ---
  const roomsQuery = useQuery<Room[]>({
    queryKey: ["rooms", "all"],
    queryFn: () => roomsApi.getAll(),
  });

  // --- Folios (resolve bookingId -> guestName + roomNumber) ---
  const foliosQuery = useQuery({
    queryKey: ["dashboard", "folios"],
    queryFn: () => dashboardApi.getFolios(),
  });

  // --- Settings (currency) ---
  const settingsQuery = useQuery({
    queryKey: ["settings"],
    queryFn: () => settingsApi.get(),
  });

  const currency = settingsQuery.data?.currency ?? "INR";

  // --- Resolve a guest name + room number per active booking ---
  interface BookingOption {
    booking: Booking;
    guestName: string;
    roomNumber: string;
  }

  const bookingOptions = useMemo<BookingOption[]>(() => {
    const bookings = bookingsQuery.data ?? [];
    const rooms = roomsQuery.data ?? [];
    const folios = foliosQuery.data ?? [];
    const roomById = new Map<string, Room>();
    for (const r of rooms) roomById.set(r.id, r);
    const folioByBooking = new Map<
      string,
      { guestName: string; roomNumber: string }
    >();
    for (const f of folios) {
      folioByBooking.set(f.bookingId, {
        guestName: f.guestName,
        roomNumber: f.roomNumber,
      });
    }
    const options: BookingOption[] = bookings.map((b) => {
      const folio = folioByBooking.get(b.id);
      const room = roomById.get(b.roomId);
      return {
        booking: b,
        guestName: folio?.guestName ?? "Unknown Guest",
        roomNumber: folio?.roomNumber ?? room?.number ?? b.roomId,
      };
    });
    // Sort by room number with numeric collation for a scannable dropdown.
    options.sort((a, b) =>
      a.roomNumber.localeCompare(b.roomNumber, undefined, { numeric: true }),
    );
    return options;
  }, [bookingsQuery.data, roomsQuery.data, foliosQuery.data]);

  // --- Auto-select the first booking once options load ---
  if (bookingOptions.length > 0 && !selectedBookingId && !settledRoomNumber) {
    setSelectedBookingId(bookingOptions[0].booking.id);
  }

  const selectedOption = useMemo(
    () =>
      bookingOptions.find((o) => o.booking.id === selectedBookingId) ?? null,
    [bookingOptions, selectedBookingId],
  );

  // --- Charges for the selected booking ---
  const chargesQuery = useQuery<POSCharge[]>({
    queryKey: ["charges", "booking", selectedBookingId],
    queryFn: () => chargesApi.getForBooking(selectedBookingId),
    enabled: !!selectedBookingId,
  });

  // --- Derived folio rows ---
  const folio = useMemo(() => {
    if (!selectedOption) return null;
    const { booking } = selectedOption;
    const nights = nightsBetween(booking.checkIn, booking.checkOut);
    const roomRentTotal = nights * booking.nightlyRate;
    const charges = chargesQuery.data ?? [];
    // POS charges sorted newest first.
    const sortedCharges = [...charges].sort(
      (a, b) =>
        new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
    );
    let posTotal = 0;
    for (const c of sortedCharges) posTotal += c.amount;
    const grandTotal = roomRentTotal + posTotal;
    return {
      nights,
      roomRentTotal,
      charges: sortedCharges,
      posTotal,
      grandTotal,
    };
  }, [selectedOption, chargesQuery.data]);

  // --- Checkout mutation ---
  const checkoutMutation = useMutation({
    mutationFn: (roomId: string) => bookingsApi.checkout(roomId),
    onSuccess: () => {
      if (selectedOption) setSettledRoomNumber(selectedOption.roomNumber);
      // Invalidate everything that depends on room/booking state so the
      // Dashboard reflects the freed room.
      queryClient.invalidateQueries({ queryKey: ["bookings", "active"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "folios"] });
      queryClient.invalidateQueries({ queryKey: ["rooms", "all"] });
      queryClient.invalidateQueries({
        queryKey: ["charges", "booking", selectedBookingId],
      });
    },
  });

  function handleSettle() {
    if (!selectedOption) return;
    checkoutMutation.mutate(selectedOption.booking.roomId);
  }

  function handleReset() {
    setSettledRoomNumber(null);
    setSelectedBookingId("");
    checkoutMutation.reset();
    queryClient.invalidateQueries({ queryKey: ["bookings", "active"] });
  }

  // ----- Loading state (initial bookings fetch) -----
  const initialLoading =
    bookingsQuery.isLoading || roomsQuery.isLoading || foliosQuery.isLoading;

  // ----- Error state (initial fetch) -----
  const initialError =
    bookingsQuery.error ?? roomsQuery.error ?? foliosQuery.error;

  // =========================================================================
  // Success view — emerald accent banner after settling
  // =========================================================================
  if (settledRoomNumber) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col gap-2"
        >
          <span className="eyebrow text-accent/80">Front Desk</span>
          <h1 className="font-display text-2xl font-semibold tracking-wide text-foreground sm:text-3xl">
            Checkout
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 rounded-xl border border-success/30 bg-card p-8 shadow-elevated transition-smooth hover:shadow-elevated"
          data-ocid="checkout.success_state"
        >
          <div className="flex flex-col items-center text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-success/40 bg-success/10">
              <CheckCircle2 className="h-8 w-8 text-success" />
            </span>
            <h2 className="mt-6 font-display text-xl font-semibold text-foreground">
              Folio settled · Room {settledRoomNumber} is vacant
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              The booking has been marked as checked out and the room is now
              available for the next arrival. The Dashboard has been refreshed.
            </p>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              data-ocid="checkout.reset_button"
            >
              <RotateCcw className="h-4 w-4" />
              Checkout another guest
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // =========================================================================
  // Main view
  // =========================================================================
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      {/* === Page header === */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col gap-2"
      >
        <span className="eyebrow text-accent/80">Front Desk</span>
        <h1 className="font-display text-2xl font-semibold tracking-wide text-foreground sm:text-3xl">
          Checkout
        </h1>
        <p className="text-sm text-muted-foreground">
          Review the master folio, settle charges, and release the room.
        </p>
      </motion.div>

      {/* === Loading state === */}
      {initialLoading && (
        <div
          className="mt-8 flex flex-col gap-6"
          data-ocid="checkout.loading_state"
        >
          <Card className="border-0 bg-card">
            <CardContent className="flex flex-col gap-4 py-6">
              <Skeleton className="h-3.5 w-24" />
              <Skeleton className="h-9 w-full" />
            </CardContent>
          </Card>
          <Card className="border-0 bg-card">
            <CardContent className="flex flex-col gap-4 py-6">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-8 w-full" />
            </CardContent>
          </Card>
        </div>
      )}

      {/* === Error state === */}
      {initialError && !initialLoading && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          role="alert"
          className="mt-8 flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4"
          data-ocid="checkout.error_state"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">
              Couldn't load active bookings
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {initialError instanceof Error
                ? initialError.message
                : "The front desk service didn't respond. Try again."}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              bookingsQuery.refetch();
              roomsQuery.refetch();
              foliosQuery.refetch();
            }}
            data-ocid="checkout.retry_button"
          >
            Retry
          </Button>
        </motion.div>
      )}

      {/* === Empty state — no active bookings === */}
      {!initialLoading && !initialError && bookingOptions.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.05 }}
          className="mt-8"
          data-ocid="checkout.empty_state"
        >
          <Card className="border-0 bg-card">
            <CardContent className="flex flex-col items-center gap-4 py-16 text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full border border-border bg-muted">
                <DoorOpen className="h-8 w-8 text-muted-foreground" />
              </span>
              <div>
                <h2 className="font-display text-lg font-semibold text-foreground">
                  No in-house guests
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
                  Checkout requires an active booking. Check in a guest first,
                  then return here to settle their folio and release the room.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* === Main content === */}
      {!initialLoading && !initialError && bookingOptions.length > 0 && (
        <div className="mt-8 flex flex-col gap-6">
          {/* === Booking selector === */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
          >
            <Card className="border-0 bg-card shadow-none transition-smooth hover:shadow-subtle">
              <CardContent className="flex flex-col gap-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-muted">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-semibold text-foreground">
                      Select an in-house booking
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      {bookingOptions.length} active{" "}
                      {bookingOptions.length === 1 ? "booking" : "bookings"} on
                      property.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="checkout-booking"
                    className="eyebrow text-muted-foreground"
                  >
                    Guest · Room
                  </Label>
                  <Select
                    value={selectedBookingId}
                    onValueChange={(v) => setSelectedBookingId(v)}
                  >
                    <SelectTrigger
                      id="checkout-booking"
                      className="w-full"
                      data-ocid="checkout-booking-select"
                    >
                      <SelectValue placeholder="Select a booking" />
                    </SelectTrigger>
                    <SelectContent data-ocid="checkout-booking-dropdown_menu">
                      {bookingOptions.map((opt, idx) => (
                        <SelectItem
                          key={opt.booking.id}
                          value={opt.booking.id}
                          data-ocid={`checkout-booking-select.item.${idx + 1}`}
                        >
                          {opt.guestName} · Room {opt.roomNumber}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Selected booking summary strip */}
                {selectedOption && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    transition={{ duration: 0.25 }}
                    className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4"
                  >
                    <SummaryCell
                      icon={<User className="h-4 w-4" />}
                      label="Guest"
                      value={selectedOption.guestName}
                    />
                    <SummaryCell
                      icon={<DoorOpen className="h-4 w-4" />}
                      label="Room"
                      value={selectedOption.roomNumber}
                    />
                    <SummaryCell
                      icon={<CalendarDays className="h-4 w-4" />}
                      label="Check-in"
                      value={selectedOption.booking.checkIn}
                    />
                    <SummaryCell
                      icon={<CalendarDays className="h-4 w-4" />}
                      label="Check-out"
                      value={selectedOption.booking.checkOut}
                    />
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* === Master folio === */}
          {selectedOption && folio && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
            >
              <Card className="border-0 bg-card shadow-none transition-smooth hover:shadow-subtle">
                <CardContent className="flex flex-col gap-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-muted">
                      <ScrollText className="h-4 w-4 text-muted-foreground" />
                    </span>
                    <div>
                      <h2 className="font-display text-base font-semibold text-foreground">
                        Master folio
                      </h2>
                      <p className="text-xs text-muted-foreground">
                        Room {selectedOption.roomNumber} ·{" "}
                        {selectedOption.guestName}
                      </p>
                    </div>
                  </div>

                  {/* Charges loading */}
                  {chargesQuery.isLoading && (
                    <div
                      className="flex items-center gap-3 py-8 text-muted-foreground"
                      data-ocid="checkout.charges.loading_state"
                    >
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="font-mono text-xs uppercase tracking-[0.2em]">
                        Loading folio
                      </span>
                    </div>
                  )}

                  {/* Charges error */}
                  {chargesQuery.isError && !chargesQuery.isLoading && (
                    <div
                      className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3"
                      data-ocid="checkout.charges.error_state"
                      role="alert"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                      <p className="text-sm text-destructive">
                        Couldn't load charges for this booking.
                      </p>
                    </div>
                  )}

                  {/* Folio table */}
                  {!chargesQuery.isLoading && !chargesQuery.isError && (
                    <div className="overflow-hidden rounded-lg border border-border">
                      <Table>
                        <TableHeader>
                          <TableRow className="bg-muted/40">
                            <TableHead className="pl-4">Line item</TableHead>
                            <TableHead>Department</TableHead>
                            <TableHead className="hidden sm:table-cell">
                              Date
                            </TableHead>
                            <TableHead className="pr-4 text-right">
                              Amount
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {/* === Room Rent section === */}
                          <SectionRow
                            icon={<BedDouble className="h-4 w-4" />}
                            label="Room Rent"
                            hint={`${folio.nights} night${folio.nights === 1 ? "" : "s"} × ${formatCurrency(selectedOption.booking.nightlyRate, currency)}`}
                          />
                          <TableRow
                            data-ocid="checkout.room_rent.item.1"
                            className="bg-card"
                          >
                            <TableCell className="pl-4 py-3 text-sm text-foreground">
                              Accommodation · Room {selectedOption.roomNumber}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className="font-mono text-[0.625rem] uppercase tracking-wider"
                              >
                                Room
                              </Badge>
                            </TableCell>
                            <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                              {selectedOption.booking.checkIn} →{" "}
                              {selectedOption.booking.checkOut}
                            </TableCell>
                            <TableCell className="pr-4 py-3 text-right font-mono text-sm font-semibold tabular-nums text-foreground">
                              {formatCurrency(folio.roomRentTotal, currency)}
                            </TableCell>
                          </TableRow>
                          <SubtotalRow
                            label="Room rent subtotal"
                            amount={folio.roomRentTotal}
                            currency={currency}
                            marker="checkout.room_rent.subtotal"
                          />

                          {/* === POS Charges section === */}
                          <SectionRow
                            icon={<Receipt className="h-4 w-4" />}
                            label="POS Charges"
                            hint={
                              folio.charges.length === 0
                                ? "No charges posted"
                                : `${folio.charges.length} ${folio.charges.length === 1 ? "entry" : "entries"}`
                            }
                          />
                          {folio.charges.length === 0 ? (
                            <TableRow
                              data-ocid="checkout.pos.empty_state"
                              className="bg-card"
                            >
                              <TableCell
                                colSpan={4}
                                className="py-6 text-center text-sm text-muted-foreground"
                              >
                                <span className="flex items-center justify-center gap-2">
                                  <Sparkles className="h-4 w-4" />
                                  No POS charges posted to this folio.
                                </span>
                              </TableCell>
                            </TableRow>
                          ) : (
                            folio.charges.map((c, idx) => (
                              <TableRow
                                key={c.id}
                                data-ocid={`checkout.pos.item.${idx + 1}`}
                                className="bg-card"
                              >
                                <TableCell className="pl-4 py-3 text-sm text-foreground">
                                  {c.description}
                                </TableCell>
                                <TableCell>
                                  <Badge
                                    variant="outline"
                                    className="font-mono text-[0.625rem] uppercase tracking-wider"
                                  >
                                    {DEPARTMENT_LABELS[c.department]}
                                  </Badge>
                                </TableCell>
                                <TableCell className="hidden text-xs text-muted-foreground sm:table-cell">
                                  {formatTimestamp(c.timestamp)}
                                </TableCell>
                                <TableCell className="pr-4 py-3 text-right font-mono text-sm font-medium tabular-nums text-foreground">
                                  {formatCurrency(c.amount, currency)}
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                          {folio.charges.length > 0 && (
                            <SubtotalRow
                              label="POS charges subtotal"
                              amount={folio.posTotal}
                              currency={currency}
                              marker="checkout.pos.subtotal"
                            />
                          )}
                        </TableBody>
                        <TableFooter>
                          <TableRow
                            className="bg-muted/40"
                            data-ocid="checkout-grand-total"
                          >
                            <TableCell
                              colSpan={3}
                              className="pl-4 font-display text-sm font-semibold uppercase tracking-[0.14em] text-foreground"
                            >
                              Grand Total
                            </TableCell>
                            <TableCell className="pr-4 text-right font-mono text-base font-bold tabular-nums text-foreground">
                              {formatCurrency(folio.grandTotal, currency)}
                            </TableCell>
                          </TableRow>
                        </TableFooter>
                      </Table>
                    </div>
                  )}

                  {/* Submit error */}
                  {checkoutMutation.isError && (
                    <div
                      className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3"
                      data-ocid="checkout.settle.error_state"
                      role="alert"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                      <p className="text-sm text-destructive">
                        {checkoutMutation.error instanceof Error
                          ? checkoutMutation.error.message
                          : "Checkout failed. Please try again."}
                      </p>
                    </div>
                  )}

                  {/* Settle action */}
                  {!chargesQuery.isLoading && !chargesQuery.isError && (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
                      <p className="text-xs text-muted-foreground sm:mr-auto">
                        Settling marks the booking as checked out and frees the
                        room immediately.
                      </p>
                      <Button
                        type="button"
                        size="lg"
                        onClick={handleSettle}
                        disabled={checkoutMutation.isPending || !selectedOption}
                        className="bg-foreground text-background hover:bg-foreground/90"
                        data-ocid="checkout-settle-btn"
                      >
                        {checkoutMutation.isPending ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Settling…
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            Settle & Checkout
                          </>
                        )}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Small presentational helpers
// ---------------------------------------------------------------------------

/** A single key/value cell in the booking summary strip. */
function SummaryCell({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1 bg-card px-4 py-3">
      <span className="flex items-center gap-1.5 text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground">
        <span className="text-muted-foreground/70">{icon}</span>
        {label}
      </span>
      <span className="truncate text-sm font-medium text-foreground">
        {value}
      </span>
    </div>
  );
}

/** A section divider row inside the folio table. */
function SectionRow({
  icon,
  label,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: string;
}) {
  return (
    <TableRow className="bg-muted/30 hover:bg-muted/30">
      <TableCell colSpan={4} className="pl-4 py-2.5">
        <span className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-md border border-border bg-card text-muted-foreground">
            {icon}
          </span>
          <span className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
            {label}
          </span>
          {hint && (
            <span className="font-mono text-[0.625rem] uppercase tracking-[0.1em] text-muted-foreground">
              · {hint}
            </span>
          )}
        </span>
      </TableCell>
    </TableRow>
  );
}

/** A subtotal row inside the folio table. */
function SubtotalRow({
  label,
  amount,
  currency,
  marker,
}: {
  label: string;
  amount: number;
  currency: string;
  marker: string;
}) {
  return (
    <TableRow
      data-ocid={marker}
      className="bg-muted/20 hover:bg-muted/20 border-t border-border"
    >
      <TableCell colSpan={3} className="pl-4 py-2.5">
        <span className="font-mono text-[0.625rem] uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </span>
      </TableCell>
      <TableCell className="pr-4 py-2.5 text-right font-mono text-sm font-semibold tabular-nums text-foreground">
        {formatCurrency(amount, currency)}
      </TableCell>
    </TableRow>
  );
}
