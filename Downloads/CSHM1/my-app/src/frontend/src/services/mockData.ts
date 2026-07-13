/**
 * In-memory mock data store for the Hotel PMS.
 *
 * Seeds believable rooms, guests, bookings, and POS charges so the UI is
 * fully functional without a backend. Exported query/mutate functions let
 * api.ts read and mutate this store; swapping to live endpoints later only
 * requires changing api.ts to call fetch instead of these functions.
 */

import {
  type Booking,
  BookingStatus,
  type Department,
  Department as Dept,
  type Guest,
  type IdProofType,
  type POSCharge,
  type Room,
  RoomCategory,
  RoomStatus,
} from "@/types/domain";

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------

const seedRooms: Room[] = [
  // Floor 1 — Standard
  {
    id: "r-101",
    number: "101",
    category: RoomCategory.standard,
    status: RoomStatus.occupied,
    rate: 120,
    floor: 1,
  },
  {
    id: "r-102",
    number: "102",
    category: RoomCategory.standard,
    status: RoomStatus.free,
    rate: 120,
    floor: 1,
  },
  {
    id: "r-103",
    number: "103",
    category: RoomCategory.standard,
    status: RoomStatus.free,
    rate: 120,
    floor: 1,
  },
  {
    id: "r-104",
    number: "104",
    category: RoomCategory.standard,
    status: RoomStatus.occupied,
    rate: 120,
    floor: 1,
  },
  // Floor 2 — Deluxe
  {
    id: "r-201",
    number: "201",
    category: RoomCategory.deluxe,
    status: RoomStatus.occupied,
    rate: 180,
    floor: 2,
  },
  {
    id: "r-202",
    number: "202",
    category: RoomCategory.deluxe,
    status: RoomStatus.free,
    rate: 180,
    floor: 2,
  },
  {
    id: "r-203",
    number: "203",
    category: RoomCategory.deluxe,
    status: RoomStatus.occupied,
    rate: 180,
    floor: 2,
  },
  {
    id: "r-204",
    number: "204",
    category: RoomCategory.deluxe,
    status: RoomStatus.free,
    rate: 180,
    floor: 2,
  },
  // Floor 3 — Deluxe
  {
    id: "r-301",
    number: "301",
    category: RoomCategory.deluxe,
    status: RoomStatus.free,
    rate: 190,
    floor: 3,
  },
  {
    id: "r-302",
    number: "302",
    category: RoomCategory.deluxe,
    status: RoomStatus.occupied,
    rate: 190,
    floor: 3,
  },
  {
    id: "r-303",
    number: "303",
    category: RoomCategory.deluxe,
    status: RoomStatus.free,
    rate: 190,
    floor: 3,
  },
  {
    id: "r-304",
    number: "304",
    category: RoomCategory.deluxe,
    status: RoomStatus.occupied,
    rate: 190,
    floor: 3,
  },
  // Floor 4 — Suite
  {
    id: "r-401",
    number: "401",
    category: RoomCategory.suite,
    status: RoomStatus.occupied,
    rate: 320,
    floor: 4,
  },
  {
    id: "r-402",
    number: "402",
    category: RoomCategory.suite,
    status: RoomStatus.free,
    rate: 320,
    floor: 4,
  },
  {
    id: "r-403",
    number: "403",
    category: RoomCategory.suite,
    status: RoomStatus.free,
    rate: 320,
    floor: 4,
  },
  {
    id: "r-404",
    number: "404",
    category: RoomCategory.suite,
    status: RoomStatus.occupied,
    rate: 320,
    floor: 4,
  },
  // Floor 5 — Presidential
  {
    id: "r-501",
    number: "501",
    category: RoomCategory.presidential,
    status: RoomStatus.occupied,
    rate: 650,
    floor: 5,
  },
  {
    id: "r-502",
    number: "502",
    category: RoomCategory.presidential,
    status: RoomStatus.free,
    rate: 650,
    floor: 5,
  },
  {
    id: "r-503",
    number: "503",
    category: RoomCategory.presidential,
    status: RoomStatus.free,
    rate: 650,
    floor: 5,
  },
  {
    id: "r-504",
    number: "504",
    category: RoomCategory.presidential,
    status: RoomStatus.occupied,
    rate: 650,
    floor: 5,
  },
];

const seedGuests: Guest[] = [
  {
    id: "g-1",
    name: "Amara Laurent",
    phone: "+1 555 0101",
    idType: "passport",
    idNumber: "PX4471892",
    email: "amara.laurent@example.com",
    nationality: "France",
    address: "12 Rue de Rivoli, Paris",
  },
  {
    id: "g-2",
    name: "Daniel Okafor",
    phone: "+1 555 0102",
    idType: "passport",
    idNumber: "PX8820114",
    email: "d.okafor@example.com",
    nationality: "Nigeria",
    address: "45 Marina Road, Lagos",
  },
  {
    id: "g-3",
    name: "Sofia Marchetti",
    phone: "+1 555 0103",
    idType: "passport",
    idNumber: "PX5592018",
    email: "sofia.m@example.com",
    nationality: "Italy",
    address: "Via del Corso 22, Rome",
  },
  {
    id: "g-4",
    name: "Hiroshi Tanaka",
    phone: "+1 555 0104",
    idType: "passport",
    idNumber: "PX1209934",
    email: "h.tanaka@example.com",
    nationality: "Japan",
    address: "3-2 Shibuya, Tokyo",
  },
  {
    id: "g-5",
    name: "Elena Vasquez",
    phone: "+1 555 0105",
    idType: "passport",
    idNumber: "PX7712045",
    email: "elena.v@example.com",
    nationality: "Spain",
    address: "Calle Mayor 8, Madrid",
  },
  {
    id: "g-6",
    name: "Marcus Bennett",
    phone: "+1 555 0106",
    idType: "drivingLicense",
    idNumber: "DL9920114",
    email: "m.bennett@example.com",
    nationality: "United Kingdom",
    address: "10 Baker Street, London",
  },
  {
    id: "g-7",
    name: "Priya Nair",
    phone: "+1 555 0107",
    idType: "passport",
    idNumber: "PX3398201",
    email: "priya.nair@example.com",
    nationality: "India",
    address: "Marine Drive 5, Mumbai",
  },
  {
    id: "g-8",
    name: "Liam Murphy",
    phone: "+1 555 0108",
    idType: "passport",
    idNumber: "PX6612039",
    email: "liam.murphy@example.com",
    nationality: "Ireland",
    address: "Grafton Street 14, Dublin",
  },
  {
    id: "g-9",
    name: "Chen Wei",
    phone: "+1 555 0109",
    idType: "passport",
    idNumber: "PX4450921",
    email: "chen.wei@example.com",
    nationality: "Singapore",
    address: "Orchard Road 99, Singapore",
  },
  {
    id: "g-10",
    name: "Isabella Rossi",
    phone: "+1 555 0110",
    idType: "nationalId",
    idNumber: "NI2200118",
    email: "i.rossi@example.com",
    nationality: "Switzerland",
    address: "Bahnhofstrasse 30, Zurich",
  },
];

function isoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 10);
}

function isoTimestamp(offsetHours: number): string {
  const d = new Date();
  d.setHours(d.getHours() - offsetHours);
  return d.toISOString();
}

const seedBookings: Booking[] = [
  {
    id: "b-1",
    guestId: "g-1",
    roomId: "r-101",
    checkIn: isoDate(-2),
    checkOut: isoDate(1),
    status: BookingStatus.active,
    nightlyRate: 120,
  },
  {
    id: "b-2",
    guestId: "g-3",
    roomId: "r-104",
    checkIn: isoDate(-1),
    checkOut: isoDate(2),
    status: BookingStatus.active,
    nightlyRate: 120,
  },
  {
    id: "b-3",
    guestId: "g-4",
    roomId: "r-201",
    checkIn: isoDate(-3),
    checkOut: isoDate(0),
    status: BookingStatus.active,
    nightlyRate: 180,
  },
  {
    id: "b-4",
    guestId: "g-7",
    roomId: "r-203",
    checkIn: isoDate(-1),
    checkOut: isoDate(3),
    status: BookingStatus.active,
    nightlyRate: 180,
  },
  {
    id: "b-5",
    guestId: "g-2",
    roomId: "r-302",
    checkIn: isoDate(-2),
    checkOut: isoDate(2),
    status: BookingStatus.active,
    nightlyRate: 190,
  },
  {
    id: "b-6",
    guestId: "g-5",
    roomId: "r-304",
    checkIn: isoDate(-1),
    checkOut: isoDate(4),
    status: BookingStatus.active,
    nightlyRate: 190,
  },
  {
    id: "b-7",
    guestId: "g-6",
    roomId: "r-401",
    checkIn: isoDate(-4),
    checkOut: isoDate(1),
    status: BookingStatus.active,
    nightlyRate: 320,
  },
  {
    id: "b-8",
    guestId: "g-9",
    roomId: "r-404",
    checkIn: isoDate(-2),
    checkOut: isoDate(0),
    status: BookingStatus.active,
    nightlyRate: 320,
  },
  {
    id: "b-9",
    guestId: "g-8",
    roomId: "r-501",
    checkIn: isoDate(-1),
    checkOut: isoDate(5),
    status: BookingStatus.active,
    nightlyRate: 650,
  },
  {
    id: "b-10",
    guestId: "g-10",
    roomId: "r-504",
    checkIn: isoDate(-3),
    checkOut: isoDate(1),
    status: BookingStatus.active,
    nightlyRate: 650,
  },
];

const seedCharges: POSCharge[] = [
  {
    id: "c-1",
    bookingId: "b-1",
    roomNumber: "101",
    department: Dept.restaurant,
    amount: 84.5,
    description: "Breakfast buffet × 2",
    timestamp: isoTimestamp(20),
  },
  {
    id: "c-2",
    bookingId: "b-1",
    roomNumber: "101",
    department: Dept.bar,
    amount: 46.0,
    description: "Cocktail selection",
    timestamp: isoTimestamp(6),
  },
  {
    id: "c-3",
    bookingId: "b-2",
    roomNumber: "104",
    department: Dept.spa,
    amount: 180.0,
    description: "Couples massage 60min",
    timestamp: isoTimestamp(28),
  },
  {
    id: "c-4",
    bookingId: "b-3",
    roomNumber: "201",
    department: Dept.restaurant,
    amount: 132.75,
    description: "Dinner à la carte × 2",
    timestamp: isoTimestamp(48),
  },
  {
    id: "c-5",
    bookingId: "b-3",
    roomNumber: "201",
    department: Dept.laundry,
    amount: 38.0,
    description: "Express laundry × 4 items",
    timestamp: isoTimestamp(30),
  },
  {
    id: "c-6",
    bookingId: "b-4",
    roomNumber: "203",
    department: Dept.bar,
    amount: 72.5,
    description: "Wine tasting flight",
    timestamp: isoTimestamp(5),
  },
  {
    id: "c-7",
    bookingId: "b-5",
    roomNumber: "302",
    department: Dept.restaurant,
    amount: 96.0,
    description: "Room service dinner",
    timestamp: isoTimestamp(12),
  },
  {
    id: "c-8",
    bookingId: "b-5",
    roomNumber: "302",
    department: Dept.spa,
    amount: 240.0,
    description: "Signature spa package",
    timestamp: isoTimestamp(36),
  },
  {
    id: "c-9",
    bookingId: "b-6",
    roomNumber: "304",
    department: Dept.bar,
    amount: 58.0,
    description: "Premium spirits",
    timestamp: isoTimestamp(8),
  },
  {
    id: "c-10",
    bookingId: "b-7",
    roomNumber: "401",
    department: Dept.restaurant,
    amount: 215.0,
    description: "Chef's tasting menu × 2",
    timestamp: isoTimestamp(72),
  },
  {
    id: "c-11",
    bookingId: "b-7",
    roomNumber: "401",
    department: Dept.spa,
    amount: 320.0,
    description: "Full day spa retreat",
    timestamp: isoTimestamp(50),
  },
  {
    id: "c-12",
    bookingId: "b-8",
    roomNumber: "404",
    department: Dept.laundry,
    amount: 64.0,
    description: "Dry cleaning × 6 items",
    timestamp: isoTimestamp(18),
  },
  {
    id: "c-13",
    bookingId: "b-9",
    roomNumber: "501",
    department: Dept.restaurant,
    amount: 380.0,
    description: "Private dining experience",
    timestamp: isoTimestamp(14),
  },
  {
    id: "c-14",
    bookingId: "b-9",
    roomNumber: "501",
    department: Dept.bar,
    amount: 145.0,
    description: "Vintage champagne",
    timestamp: isoTimestamp(4),
  },
  {
    id: "c-15",
    bookingId: "b-10",
    roomNumber: "504",
    department: Dept.spa,
    amount: 480.0,
    description: "Presidential spa suite",
    timestamp: isoTimestamp(40),
  },
];

const seedSettings = {
  hotelName: "Hotel PMS",
  address: "1 Grand Boulevard, Metropolis",
  phone: "+1 555 1000",
  email: "frontdesk@hotelpms.com",
  currency: "INR",
  taxRate: 12.5,
  invoicePrefix: "HPMS-2026-",
  invoiceFooter: "Thank you for staying with us.",
};

// ---------------------------------------------------------------------------
// Mutable in-memory store
// ---------------------------------------------------------------------------

const store = {
  rooms: [...seedRooms],
  guests: [...seedGuests],
  bookings: [...seedBookings],
  charges: [...seedCharges],
  settings: { ...seedSettings },
};

let idCounter = 1000;
function nextId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

// ---------------------------------------------------------------------------
// Query functions
// ---------------------------------------------------------------------------

export function listRooms(): Room[] {
  return [...store.rooms];
}

export function listGuests(): Guest[] {
  return [...store.guests];
}

export function listBookings(): Booking[] {
  return [...store.bookings];
}

export function listActiveBookings(): Booking[] {
  return store.bookings.filter((b) => b.status === BookingStatus.active);
}

export function listCharges(): POSCharge[] {
  return [...store.charges];
}

export function getChargesForBooking(bookingId: string): POSCharge[] {
  return store.charges.filter((c) => c.bookingId === bookingId);
}

export function getSettings() {
  return { ...store.settings };
}

export function getDashboardStats() {
  const occupied = store.rooms.filter(
    (r) => r.status === RoomStatus.occupied,
  ).length;
  const free = store.rooms.filter((r) => r.status === RoomStatus.free).length;
  const total = store.rooms.length;
  const activeBookings = store.bookings.filter(
    (b) => b.status === BookingStatus.active,
  );
  const today = isoDate(0);
  const todayArrivals = store.bookings.filter(
    (b) => b.checkIn === today && b.status === BookingStatus.active,
  ).length;
  const todayDepartures = store.bookings.filter(
    (b) => b.checkOut === today && b.status === BookingStatus.active,
  ).length;
  const todayRevenue = store.charges
    .filter((c) => c.timestamp.slice(0, 10) === today)
    .reduce((sum, c) => sum + c.amount, 0);
  const pendingCharges = store.charges.reduce((sum, c) => sum + c.amount, 0);
  return {
    occupiedRooms: occupied,
    freeRooms: free,
    totalRooms: total,
    occupancyRate: total > 0 ? Math.round((occupied / total) * 100) : 0,
    inHouseGuests: activeBookings.length,
    todayArrivals,
    todayDepartures,
    todayRevenue,
    pendingCharges,
  };
}

export function getFolioSummaries() {
  const active = listActiveBookings();
  return active.map((b) => {
    const guest = store.guests.find((g) => g.id === b.guestId);
    const room = store.rooms.find((r) => r.id === b.roomId);
    const charges = getChargesForBooking(b.id);
    const total = charges.reduce((sum, c) => sum + c.amount, 0);
    return {
      bookingId: b.id,
      guestName: guest?.name ?? "Unknown Guest",
      roomNumber: room?.number ?? "—",
      charges,
      total,
    };
  });
}

// ---------------------------------------------------------------------------
// Mutate functions
// ---------------------------------------------------------------------------

export interface CheckInInput {
  guestId: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  /**
   * Optional guest details captured at check-in. When provided, mockCheckIn
   * registers a new guest in the store (keyed by guestId) so the booking's
   * folio resolves to the correct guest name instead of "Unknown Guest".
   * If a guest with this guestId already exists, it is left unchanged.
   */
  guestDetails?: {
    name: string;
    phone: string;
    idType: IdProofType;
    idNumber: string;
  };
}

export function checkIn(input: CheckInInput): Booking {
  const room = store.rooms.find((r) => r.id === input.roomId);
  if (!room) throw new Error("Room not found");
  if (room.status === RoomStatus.occupied)
    throw new Error("Room is already occupied");

  // Register the guest if details were provided and no guest with this id
  // exists yet. This keeps getFolioSummaries() able to resolve the name.
  if (input.guestDetails) {
    const existing = store.guests.find((g) => g.id === input.guestId);
    if (!existing) {
      const { name, phone, idType, idNumber } = input.guestDetails;
      store.guests.push({
        id: input.guestId,
        name,
        phone,
        idType,
        idNumber,
        email: "",
        nationality: "",
        address: "",
      });
    }
  }

  const booking: Booking = {
    id: nextId("b"),
    guestId: input.guestId,
    roomId: input.roomId,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    status: BookingStatus.active,
    nightlyRate: room.rate,
  };
  store.bookings.push(booking);
  room.status = RoomStatus.occupied;
  return booking;
}

export interface AddChargeInput {
  bookingId: string;
  department: Department;
  amount: number;
  description: string;
}

export function addCharge(input: AddChargeInput): POSCharge {
  const booking = store.bookings.find((b) => b.id === input.bookingId);
  if (!booking) throw new Error("Booking not found");
  const room = store.rooms.find((r) => r.id === booking.roomId);
  const charge: POSCharge = {
    id: nextId("c"),
    bookingId: input.bookingId,
    roomNumber: room?.number ?? "—",
    department: input.department,
    amount: input.amount,
    description: input.description,
    timestamp: new Date().toISOString(),
  };
  store.charges.push(charge);
  return charge;
}

export function checkout(roomId: string): Booking {
  const booking = store.bookings.find(
    (b) => b.roomId === roomId && b.status === BookingStatus.active,
  );
  if (!booking) throw new Error("No active booking for this room");
  booking.status = BookingStatus.checkedOut;
  const room = store.rooms.find((r) => r.id === roomId);
  if (room) room.status = RoomStatus.free;
  return booking;
}

export function extendStay(roomId: string, checkOut: string): Booking {
  const booking = store.bookings.find(
    (b) => b.roomId === roomId && b.status === BookingStatus.active,
  );
  if (!booking) throw new Error("No active booking for this room");
  if (checkOut <= booking.checkOut)
    throw new Error("The extended checkout date must be later than the current checkout date");
  booking.checkOut = checkOut;
  return { ...booking };
}

export function saveSettings(data: Partial<typeof seedSettings>) {
  store.settings = { ...store.settings, ...data };
  return { ...store.settings };
}
