/**
 * Check-in page — single-page guest registration + room assignment.
 *
 * Captures guest details (name, phone, ID proof type + number), lets the
 * agent pick an available room from roomsApi.getAll() filtered to status
 * "free", sets check-in and expected checkout dates, then calls
 * bookingsApi.checkIn(). On success, shows an emerald-accented
 * confirmation panel with the booking summary and a "Check in another
 * guest" reset action.
 *
 * Design: borderless card, subtle shadow on hover only, lots of white
 * space, monochrome palette with a single emerald accent for success.
 */

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { bookingsApi, roomsApi } from "@/services/api";
import {
  type Booking,
  ID_PROOF_TYPE_LABELS,
  type IdProofType,
  ROOM_CATEGORY_LABELS,
  type Room,
} from "@/types/domain";
import { IdProofType as IdProofTypeValues } from "@/types/domain";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  BedDouble,
  CalendarDays,
  CheckCircle2,
  DoorOpen,
  Hash,
  IdCard,
  Loader2,
  Phone,
  RotateCcw,
  User,
  UserPlus,
} from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";

// ---------------------------------------------------------------------------
// Form state shape
// ---------------------------------------------------------------------------

interface CheckInFormState {
  guestName: string;
  phone: string;
  idProofType: IdProofType | "";
  idProofNumber: string;
  roomId: string;
  checkInDate: string;
  expectedCheckoutDate: string;
}

const EMPTY_FORM: CheckInFormState = {
  guestName: "",
  phone: "",
  idProofType: "",
  idProofNumber: "",
  roomId: "",
  checkInDate: "",
  expectedCheckoutDate: "",
};

/** Today's date as YYYY-MM-DD for the check-in default + min. */
function todayISO(): string {
  const d = new Date();
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 10);
}

/** Tomorrow's date as YYYY-MM-DD for the default expected checkout. */
function tomorrowISO(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 10);
}

const ID_PROOF_KEYS = Object.keys(IdProofTypeValues) as IdProofType[];

/**
 * Build a stable, deterministic guest id from the captured form data so the
 * booking's folio resolves to the right guest name. The id is a slug of the
 * guest name plus a short hash of name + phone + id number — deterministic
 * for the same inputs (so re-checking-in the same details is idempotent)
 * yet distinct for different guests.
 */
function buildGuestId(form: CheckInFormState): string {
  const name = form.guestName.trim().toLowerCase();
  const slug = name.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const seed = `${name}|${form.phone.trim()}|${form.idProofNumber.trim()}`;
  // Simple FNV-1a hash -> short hex string. Deterministic, no crypto needed.
  let hash = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  const suffix = (hash >>> 0).toString(16).padStart(8, "0").slice(0, 6);
  return `g-${slug || "guest"}-${suffix}`;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export function CheckInPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<CheckInFormState>({
    ...EMPTY_FORM,
    checkInDate: todayISO(),
    expectedCheckoutDate: tomorrowISO(),
  });
  const [touched, setTouched] = useState(false);
  const [selectedFloor, setSelectedFloor] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(
    null,
  );

  // Available rooms — filtered to status "free" on the client.
  const roomsQuery = useQuery<Room[]>({
    queryKey: ["rooms", "all"],
    queryFn: async () => roomsApi.getAll(),
    staleTime: 30_000,
  });

  const availableRooms = useMemo(
    () =>
      (roomsQuery.data ?? [])
        .filter((r) => r.status === "free")
        .sort((a, b) =>
          a.number.localeCompare(b.number, undefined, { numeric: true }),
        ),
    [roomsQuery.data],
  );

  const selectedRoom = useMemo(
    () => availableRooms.find((r) => r.id === form.roomId) ?? null,
    [availableRooms, form.roomId],
  );
  const availableFloors = useMemo(
    () => [...new Set(availableRooms.map((room) => room.floor))].sort((a, b) => a - b),
    [availableRooms],
  );
  const roomsOnSelectedFloor = useMemo(
    () => availableRooms.filter((room) => String(room.floor) === selectedFloor),
    [availableRooms, selectedFloor],
  );

  // ----- Validation (inline on blur / after first submit attempt) -----
  const errors = useMemo(() => {
    const e: Partial<Record<keyof CheckInFormState, string>> = {};
    if (form.guestName.trim().length < 2)
      e.guestName = "Enter the guest's full name.";
    if (form.phone.trim().length < 4) e.phone = "Enter a contact number.";
    if (!form.idProofType) e.idProofType = "Select an ID proof type.";
    if (form.idProofNumber.trim().length < 2)
      e.idProofNumber = "Enter the ID number.";
    if (!form.roomId) e.roomId = "Assign an available room.";
    if (!form.checkInDate) e.checkInDate = "Pick a check-in date.";
    if (!form.expectedCheckoutDate)
      e.expectedCheckoutDate = "Pick an expected checkout date.";
    if (
      form.checkInDate &&
      form.expectedCheckoutDate &&
      form.expectedCheckoutDate <= form.checkInDate
    )
      e.expectedCheckoutDate = "Checkout must be after check-in.";
    return e;
  }, [form]);

  const hasErrors = Object.keys(errors).length > 0;

  // ----- Check-in mutation -----
  // Mirrors CheckoutPage: on success, invalidate every query that depends on
  // room/booking state so the room list, dashboard, active bookings, and
  // folios all refresh. The just-checked-in room disappears from the
  // available-rooms dropdown and shows as occupied on the dashboard.
  const checkInMutation = useMutation({
    mutationFn: bookingsApi.checkIn,
    onSuccess: (booking) => {
      setConfirmedBooking(booking);
      queryClient.invalidateQueries({ queryKey: ["rooms", "all"] });
      queryClient.invalidateQueries({ queryKey: ["bookings", "active"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard", "folios"] });
    },
  });

  const submitting = checkInMutation.isPending;
  const canSubmit = !hasErrors && !submitting;
  const submitError = checkInMutation.isError
    ? checkInMutation.error instanceof Error
      ? checkInMutation.error.message
      : "Check-in failed. Please try again."
    : null;

  // ----- Handlers -----
  function update<K extends keyof CheckInFormState>(
    key: K,
    value: CheckInFormState[K],
  ) {
    setForm((f) => ({ ...f, [key]: value }));
    if (checkInMutation.isError) checkInMutation.reset();
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setTouched(true);
    if (hasErrors) return;

    // Generate a stable guest id from the captured details and pass the
    // details through so the mock layer registers the guest — this makes
    // the booking's folio resolve to the correct guest name.
    const guestId = buildGuestId(form);
    checkInMutation.mutate({
      guestId,
      roomId: form.roomId,
      checkIn: form.checkInDate,
      checkOut: form.expectedCheckoutDate,
      guestDetails: {
        name: form.guestName.trim(),
        phone: form.phone.trim(),
        idType: form.idProofType as IdProofType,
        idNumber: form.idProofNumber.trim(),
      },
    });
  }

  function resetForm() {
    setForm({
      ...EMPTY_FORM,
      checkInDate: todayISO(),
      expectedCheckoutDate: tomorrowISO(),
    });
    setTouched(false);
    setConfirmedBooking(null);
    checkInMutation.reset();
    roomsQuery.refetch();
  }

  // ----- Success view -----
  if (confirmedBooking) {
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
            Check-in
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="mt-8 rounded-xl border border-success/30 bg-card p-8 shadow-elevated transition-smooth hover:shadow-elevated"
          data-ocid="checkin.success_state"
        >
          <div className="flex flex-col items-center text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-success/40 bg-success/10">
              <CheckCircle2 className="h-8 w-8 text-success" />
            </span>
            <h2 className="mt-6 font-display text-xl font-semibold text-foreground">
              Guest checked in
            </h2>
            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              The booking is active and the room has been marked occupied. A
              confirmation summary is below.
            </p>
          </div>

          <dl className="mt-8 grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
            <SummaryRow
              icon={<User className="h-4 w-4" />}
              label="Guest"
              value={form.guestName}
            />
            <SummaryRow
              icon={<Phone className="h-4 w-4" />}
              label="Phone"
              value={form.phone}
            />
            <SummaryRow
              icon={<IdCard className="h-4 w-4" />}
              label="ID Proof"
              value={
                form.idProofType
                  ? `${ID_PROOF_TYPE_LABELS[form.idProofType]} · ${form.idProofNumber}`
                  : "—"
              }
            />
            <SummaryRow
              icon={<DoorOpen className="h-4 w-4" />}
              label="Room"
              value={
                selectedRoom
                  ? `Room ${selectedRoom.number} · Floor ${selectedRoom.floor} · ${ROOM_CATEGORY_LABELS[selectedRoom.category]}`
                  : "—"
              }
            />
            <SummaryRow
              icon={<CalendarDays className="h-4 w-4" />}
              label="Check-in"
              value={form.checkInDate}
            />
            <SummaryRow
              icon={<CalendarDays className="h-4 w-4" />}
              label="Expected checkout"
              value={form.expectedCheckoutDate}
            />
          </dl>

          <div className="mt-6 flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Hash className="h-4 w-4" />
              <span className="font-mono text-xs uppercase tracking-[0.18em]">
                Booking
              </span>
            </div>
            <span className="font-mono text-sm font-medium text-foreground">
              {confirmedBooking.id}
            </span>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={resetForm}
              data-ocid="checkin.reset_button"
            >
              <RotateCcw className="h-4 w-4" />
              Check in another guest
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ----- Form view -----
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
          Check-in
        </h1>
        <p className="text-sm text-muted-foreground">
          Register a guest and assign an available room in a single page.
        </p>
      </motion.div>

      <motion.form
        onSubmit={handleSubmit}
        noValidate
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.05 }}
        className="mt-8 rounded-xl border-0 bg-card p-6 shadow-sm transition-smooth hover:shadow-elevated sm:p-8"
        data-ocid="checkin.form"
      >
        {/* Guest details section */}
        <fieldset className="space-y-5">
          <legend className="mb-1 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-muted">
              <User className="h-3.5 w-3.5 text-foreground" />
            </span>
            <span className="eyebrow">Guest details</span>
          </legend>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              id="guestName"
              label="Full name"
              icon={<User className="h-4 w-4" />}
              error={touched ? errors.guestName : undefined}
            >
              <Input
                id="guestName"
                name="guestName"
                type="text"
                autoComplete="name"
                placeholder="e.g. Amara Laurent"
                value={form.guestName}
                onChange={(e) => update("guestName", e.target.value)}
                aria-invalid={touched && !!errors.guestName}
                aria-describedby={
                  touched && errors.guestName ? "guestName-error" : undefined
                }
                data-ocid="checkin.input.guest_name"
              />
            </Field>

            <Field
              id="phone"
              label="Phone"
              icon={<Phone className="h-4 w-4" />}
              error={touched ? errors.phone : undefined}
            >
              <Input
                id="phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="e.g. +1 555 0101"
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                aria-invalid={touched && !!errors.phone}
                aria-describedby={
                  touched && errors.phone ? "phone-error" : undefined
                }
                data-ocid="checkin.input.phone"
              />
            </Field>

            <Field
              id="idProofType"
              label="ID proof type"
              icon={<IdCard className="h-4 w-4" />}
              error={touched ? errors.idProofType : undefined}
            >
              <Select
                value={form.idProofType}
                onValueChange={(v) => update("idProofType", v as IdProofType)}
              >
                <SelectTrigger
                  id="idProofType"
                  className="w-full"
                  aria-invalid={touched && !!errors.idProofType}
                  aria-describedby={
                    touched && errors.idProofType
                      ? "idProofType-error"
                      : undefined
                  }
                  data-ocid="checkin.select.id_proof_type"
                >
                  <SelectValue placeholder="Select ID type" />
                </SelectTrigger>
                <SelectContent data-ocid="checkin.dropdown_menu.id_proof_type">
                  {ID_PROOF_KEYS.map((key) => (
                    <SelectItem key={key} value={key}>
                      {ID_PROOF_TYPE_LABELS[key]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field
              id="idProofNumber"
              label="ID number"
              icon={<Hash className="h-4 w-4" />}
              error={touched ? errors.idProofNumber : undefined}
            >
              <Input
                id="idProofNumber"
                name="idProofNumber"
                type="text"
                placeholder="e.g. PX4471892"
                value={form.idProofNumber}
                onChange={(e) => update("idProofNumber", e.target.value)}
                aria-invalid={touched && !!errors.idProofNumber}
                aria-describedby={
                  touched && errors.idProofNumber
                    ? "idProofNumber-error"
                    : undefined
                }
                data-ocid="checkin.input.id_proof_number"
              />
            </Field>
          </div>
        </fieldset>

        <div className="my-8 h-px bg-border" />

        {/* Room assignment section */}
        <fieldset className="space-y-5">
          <legend className="mb-1 flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-muted">
              <BedDouble className="h-3.5 w-3.5 text-foreground" />
            </span>
            <span className="eyebrow">Room assignment</span>
          </legend>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Field id="floor" label="Select Floor" icon={<BedDouble className="h-4 w-4" />}>
            <Select value={selectedFloor} onValueChange={(value) => { setSelectedFloor(value); update("roomId", ""); }} disabled={roomsQuery.isLoading}>
              <SelectTrigger id="floor" className="w-full" data-ocid="checkin.select.floor"><SelectValue placeholder="Select Floor" /></SelectTrigger>
              <SelectContent>
                {availableFloors.map((floor) => <SelectItem key={floor} value={String(floor)}>Floor {floor}</SelectItem>)}
              </SelectContent>
            </Select>
          </Field>
          <Field
            id="roomId"
            label="Select Room"
            icon={<DoorOpen className="h-4 w-4" />}
            error={touched ? errors.roomId : undefined}
            hint={
              roomsQuery.isLoading
                ? "Loading rooms…"
                : selectedFloor ? `${roomsOnSelectedFloor.length} room${roomsOnSelectedFloor.length === 1 ? "" : "s"} available on this floor` : "Select a floor first"
            }
          >
            <Select
              value={form.roomId}
              onValueChange={(v) => update("roomId", v)}
              disabled={roomsQuery.isLoading || !selectedFloor}
            >
              <SelectTrigger
                id="roomId"
                className="w-full"
                aria-invalid={touched && !!errors.roomId}
                aria-describedby={
                  touched && errors.roomId ? "roomId-error" : undefined
                }
                data-ocid="checkin.select.room"
              >
                <SelectValue
                  placeholder={
                    roomsQuery.isLoading ? "Loading rooms…" : "Select a room"
                  }
                />
              </SelectTrigger>
              <SelectContent data-ocid="checkin.dropdown_menu.room">
                {roomsOnSelectedFloor.length === 0 && !roomsQuery.isLoading ? (
                  <SelectItem value="__none" disabled>
                    No rooms available
                  </SelectItem>
                ) : (
                  roomsOnSelectedFloor.map((room, idx) => (
                    <SelectItem
                      key={room.id}
                      value={room.id}
                      data-ocid={`checkin.item.${idx + 1}`}
                    >
                      Room {room.number} · Floor {room.floor} ·{" "}
                      {ROOM_CATEGORY_LABELS[room.category]}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </Field>
          </div>

          {selectedRoom && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              transition={{ duration: 0.25 }}
              className="flex items-center justify-between rounded-lg border border-border bg-muted/40 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-card">
                  <BedDouble className="h-4 w-4 text-foreground" />
                </span>
                <div className="flex flex-col">
                  <span className="font-display text-sm font-semibold text-foreground">
                    Room {selectedRoom.number}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {ROOM_CATEGORY_LABELS[selectedRoom.category]} · Floor{" "}
                    {selectedRoom.floor}
                  </span>
                </div>
              </div>
              <div className="flex flex-col items-end">
                <span className="font-mono text-sm font-medium text-foreground">
                  ₹{selectedRoom.rate.toFixed(0)}
                </span>
                <span className="text-xs text-muted-foreground">per night</span>
              </div>
            </motion.div>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Field
              id="checkInDate"
              label="Check-in date"
              icon={<CalendarDays className="h-4 w-4" />}
              error={touched ? errors.checkInDate : undefined}
            >
              <Input
                id="checkInDate"
                name="checkInDate"
                type="date"
                min={todayISO()}
                value={form.checkInDate}
                onChange={(e) => update("checkInDate", e.target.value)}
                aria-invalid={touched && !!errors.checkInDate}
                aria-describedby={
                  touched && errors.checkInDate
                    ? "checkInDate-error"
                    : undefined
                }
                data-ocid="checkin.input.check_in_date"
              />
            </Field>

            <Field
              id="expectedCheckoutDate"
              label="Expected checkout"
              icon={<CalendarDays className="h-4 w-4" />}
              error={touched ? errors.expectedCheckoutDate : undefined}
            >
              <Input
                id="expectedCheckoutDate"
                name="expectedCheckoutDate"
                type="date"
                min={form.checkInDate || todayISO()}
                value={form.expectedCheckoutDate}
                onChange={(e) => update("expectedCheckoutDate", e.target.value)}
                aria-invalid={touched && !!errors.expectedCheckoutDate}
                aria-describedby={
                  touched && errors.expectedCheckoutDate
                    ? "expectedCheckoutDate-error"
                    : undefined
                }
                data-ocid="checkin.input.expected_checkout_date"
              />
            </Field>
          </div>
        </fieldset>

        {/* Submit error */}
        {submitError && (
          <div
            role="alert"
            className="mt-6 flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
            data-ocid="checkin.error_state"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
          <Button
            type="button"
            variant="ghost"
            onClick={resetForm}
            disabled={submitting}
            data-ocid="checkin.cancel_button"
          >
            Clear
          </Button>
          <Button
            type="submit"
            size="lg"
            disabled={!canSubmit}
            className="bg-foreground text-background hover:bg-foreground/90"
            data-ocid="checkin.submit_button"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Checking in…
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Complete check-in
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      </motion.form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Small presentational helpers
// ---------------------------------------------------------------------------

interface FieldProps {
  id: string;
  label: string;
  icon?: React.ReactNode;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}

/** Labeled form field with inline error + optional hint. */
function Field({ id, label, icon, error, hint, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <Label
        htmlFor={id}
        className="text-xs uppercase tracking-[0.18em] text-muted-foreground"
      >
        {icon ? <span className="text-muted-foreground/70">{icon}</span> : null}
        {label}
      </Label>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="text-xs text-destructive"
          data-ocid={`checkin.field_error.${id}`}
        >
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-muted-foreground/70">{hint}</p>
      ) : null}
    </div>
  );
}

/** A single key/value row in the success summary grid. */
function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 bg-card px-4 py-3">
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-muted-foreground">
        <span className="text-muted-foreground/70">{icon}</span>
        {label}
      </div>
      <span className="text-right text-sm font-medium text-foreground">
        {value}
      </span>
    </div>
  );
}
