/**
 * Hotel PMS — domain types.
 *
 * Self-contained strict TypeScript interfaces for the Hotel PMS frontend.
 * No dependency on backend.ts or backend.d.ts — all types and enums are
 * defined here so the frontend can run on mock data via api.ts.
 */

// ---------------------------------------------------------------------------
// Enums (string unions + runtime value objects for select/iteration)
// ---------------------------------------------------------------------------

export type RoomStatus = "free" | "occupied";
export const RoomStatus = {
  free: "free" as const,
  occupied: "occupied" as const,
};

export type BookingStatus = "active" | "checkedOut" | "cancelled";
export const BookingStatus = {
  active: "active" as const,
  checkedOut: "checkedOut" as const,
  cancelled: "cancelled" as const,
};

export type Department = "room" | "restaurant" | "bar" | "spa" | "laundry";
export const Department = {
  room: "room" as const,
  restaurant: "restaurant" as const,
  bar: "bar" as const,
  spa: "spa" as const,
  laundry: "laundry" as const,
};

export type IdProofType =
  | "passport"
  | "nationalId"
  | "drivingLicense"
  | "other";
export const IdProofType = {
  passport: "passport" as const,
  nationalId: "nationalId" as const,
  drivingLicense: "drivingLicense" as const,
  other: "other" as const,
};

export type RoomCategory = "standard" | "deluxe" | "suite" | "presidential";
export const RoomCategory = {
  standard: "standard" as const,
  deluxe: "deluxe" as const,
  suite: "suite" as const,
  presidential: "presidential" as const,
};

// ---------------------------------------------------------------------------
// Core domain interfaces
// ---------------------------------------------------------------------------

/** A registered guest at the property. */
export interface Guest {
  id: string;
  name: string;
  phone: string;
  idType: IdProofType;
  idNumber: string;
  email: string;
  nationality: string;
  address: string;
}

/** A rentable room at the property. */
export interface Room {
  id: string;
  number: string;
  category: RoomCategory;
  status: RoomStatus;
  rate: number;
  floor: number;
}

/** A booking tying a guest to a room for a stay. */
export interface Booking {
  id: string;
  guestId: string;
  roomId: string;
  checkIn: string; // ISO date string (YYYY-MM-DD)
  checkOut: string; // ISO date string (YYYY-MM-DD)
  status: BookingStatus;
  nightlyRate: number;
}

/** A POS charge posted to a booking's folio. */
export interface POSCharge {
  id: string;
  bookingId: string;
  roomNumber: string;
  department: Department;
  amount: number;
  description: string;
  timestamp: string; // ISO datetime string
}

// ---------------------------------------------------------------------------
// Aggregate / summary types
// ---------------------------------------------------------------------------

/** Aggregated dashboard statistics derived from the in-memory store. */
export interface DashboardStats {
  occupiedRooms: number;
  freeRooms: number;
  totalRooms: number;
  occupancyRate: number;
  inHouseGuests: number;
  todayArrivals: number;
  todayDepartures: number;
  todayRevenue: number;
  pendingCharges: number;
}

/** A single folio summary row for an in-house guest. */
export interface FolioSummary {
  bookingId: string;
  guestName: string;
  roomNumber: string;
  charges: POSCharge[];
  total: number;
}

/** The authenticated user surfaced by the JWT auth flow. */
export interface AuthUser {
  name: string;
  email: string;
}

/** Hotel-level settings editable from the Settings page. */
export interface HotelSettings {
  hotelName: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
  taxRate: number;
  invoicePrefix: string;
  invoiceFooter: string;
}

// ---------------------------------------------------------------------------
// Label maps for display
// ---------------------------------------------------------------------------

export const ROOM_STATUS_LABELS: Record<RoomStatus, string> = {
  free: "Free",
  occupied: "Occupied",
};

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  active: "Active",
  checkedOut: "Checked Out",
  cancelled: "Cancelled",
};

export const DEPARTMENT_LABELS: Record<Department, string> = {
  room: "Room",
  restaurant: "Restaurant",
  bar: "Bar",
  spa: "Spa",
  laundry: "Laundry",
};

export const ID_PROOF_TYPE_LABELS: Record<IdProofType, string> = {
  passport: "Passport",
  nationalId: "National ID",
  drivingLicense: "Driving License",
  other: "Other",
};

export const ROOM_CATEGORY_LABELS: Record<RoomCategory, string> = {
  standard: "Standard",
  deluxe: "Deluxe",
  suite: "Suite",
  presidential: "Presidential",
};
