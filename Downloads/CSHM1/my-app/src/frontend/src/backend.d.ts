import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<HttpHeader>;
}
export interface HttpRequestResult {
    status: bigint;
    body: Uint8Array;
    headers: Array<HttpHeader>;
}
export interface Room {
    id: string;
    floor: bigint;
    currentGuestId?: string;
    status: RoomStatus;
    currentBookingId?: string;
    housekeepingStatus: HousekeepingStatus;
    rate: number;
    number: string;
    category: RoomCategory;
}
export interface OccupancyReport {
    vacantRoomNights: bigint;
    occupiedRoomNights: bigint;
    filter: ReportFilter;
    occupancyRate: number;
}
export interface RevenueReport {
    filter: ReportFilter;
    totalRevenue: number;
    byOutlet: Array<[OutletType, number]>;
}
export interface StaffUser {
    principal: Principal;
    active: boolean;
    name: string;
    role: StaffRole;
    email: string;
    phone: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: HttpRequestResult;
}
export interface Booking {
    id: string;
    status: BookingStatus;
    bookingNumber: string;
    createdAt: Timestamp;
    checkInDate: Timestamp;
    expectedCheckOutDate: Timestamp;
    actualCheckOutDate?: Timestamp;
    roomId: string;
    guestId: string;
}
export interface OutletCharge {
    id: string;
    bookingId: string;
    createdAt: Timestamp;
    createdBy: Principal;
    totalAmount: number;
    outletType: OutletType;
    items: Array<ChargeLine>;
    roomId: string;
    guestId: string;
}
export interface Payment {
    id: string;
    method: PaymentMethod;
    createdAt: Timestamp;
    invoiceId: string;
    receivedBy: Principal;
    amount: number;
}
export interface Invoice {
    id: string;
    tax: number;
    status: InvoiceStatus;
    paymentMethod?: PaymentMethod;
    bookingId: string;
    balance: number;
    roomCharges: number;
    createdAt: Timestamp;
    otherCharges: number;
    checkInDate: Timestamp;
    grandTotal: number;
    invoiceNumber: string;
    barCharges: number;
    discount: number;
    laundryCharges: number;
    checkOutDate: Timestamp;
    roomId: string;
    paidAmount: number;
    restaurantCharges: number;
    spaCharges: number;
    guestId: string;
}
export type Error_ = {
    __kind__: "FrontendOriginsNotConfigured";
    FrontendOriginsNotConfigured: null;
} | {
    __kind__: "MixedSsoSources";
    MixedSsoSources: {
        otherKeys: Array<string>;
        ssoKeys: Array<string>;
    };
} | {
    __kind__: "Stale";
    Stale: {
        ageNs: bigint;
    };
} | {
    __kind__: "MalformedCandid";
    MalformedCandid: null;
} | {
    __kind__: "AmbiguousAttribute";
    AmbiguousAttribute: {
        field: string;
        sources: Array<string>;
    };
} | {
    __kind__: "NoAttributes";
    NoAttributes: null;
} | {
    __kind__: "UnknownNonce";
    UnknownNonce: null;
} | {
    __kind__: "UntrustedSsoSource";
    UntrustedSsoSource: {
        domain: string;
    };
} | {
    __kind__: "MissingField";
    MissingField: string;
} | {
    __kind__: "FrontendOriginMismatch";
    FrontendOriginMismatch: {
        got: string;
        expected: Array<string>;
    };
};
export interface ReportFilter {
    endDate: Timestamp;
    outletType?: OutletType;
    startDate: Timestamp;
}
export interface TaxReport {
    taxableRevenue: number;
    filter: ReportFilter;
    taxCollected: number;
}
export interface HttpHeader {
    value: string;
    name: string;
}
export type Result = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: Error_;
};
export interface Guest {
    id: string;
    guestCount: bigint;
    name: string;
    createdAt: Timestamp;
    createdBy: Principal;
    nationality: string;
    email: string;
    address: string;
    idProofType: IdProofType;
    phone: string;
    idProofNumber: string;
}
export interface DashboardStats {
    pendingPayments: number;
    occupiedRooms: bigint;
    vacantRooms: bigint;
    todayArrivals: bigint;
    todayDepartures: bigint;
    totalRevenue: number;
}
export interface ChargeItem {
    id: string;
    name: string;
    category: string;
    price: number;
}
export interface ChargeLine {
    itemId: string;
    name: string;
    quantity: bigint;
    price: number;
    amount: number;
}
export type LoginResult = {
    __kind__: "ok";
    ok: {
        principal: Principal;
        username: string;
        name: string;
        role: StaffRole;
    };
} | {
    __kind__: "err";
    err: LoginError;
};
export interface HotelSettings {
    hotelName: string;
    email: string;
    invoicePrefix: string;
    currency: string;
    address: string;
    phone: string;
    invoiceFooter: string;
    taxRate: number;
}
export interface PaymentReport {
    totalCollected: number;
    filter: ReportFilter;
    byMethod: Array<[PaymentMethod, number]>;
}
export interface GuestLedger {
    bookingId: string;
    roomCharges: number;
    otherCharges: number;
    guestName: string;
    roomNumber: string;
    grandTotal: number;
    barCharges: number;
    laundryCharges: number;
    restaurantCharges: number;
    spaCharges: number;
}
export enum BookingStatus {
    active = "active",
    cancelled = "cancelled",
    checkedOut = "checkedOut"
}
export enum HousekeepingStatus {
    clean = "clean",
    dirty = "dirty",
    inProgress = "inProgress"
}
export enum IdProofType {
    other = "other",
    passport = "passport",
    nationalId = "nationalId",
    drivingLicense = "drivingLicense"
}
export enum InvoiceStatus {
    paid = "paid",
    unpaid = "unpaid",
    partial = "partial"
}
export enum LoginError {
    inactive = "inactive",
    invalidCredentials = "invalidCredentials"
}
export enum OutletType {
    bar = "bar",
    resortSpa = "resortSpa",
    restaurant = "restaurant",
    laundry = "laundry"
}
export enum PaymentMethod {
    upi = "upi",
    card = "card",
    cash = "cash",
    bankTransfer = "bankTransfer"
}
export enum RoomCategory {
    deluxe = "deluxe",
    presidential = "presidential",
    suite = "suite",
    standard = "standard"
}
export enum RoomStatus {
    occupied = "occupied",
    vacant = "vacant",
    reserved = "reserved",
    maintenance = "maintenance"
}
export enum StaffRole {
    bar = "bar",
    manager = "manager",
    frontOffice = "frontOffice",
    resortSpa = "resortSpa",
    restaurant = "restaurant",
    administrator = "administrator"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addCharge(charge: OutletCharge): Promise<OutletCharge>;
    addChargeItem(item: ChargeItem): Promise<ChargeItem>;
    addRoom(room: Room): Promise<Room>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    cancelBooking(bookingId: string): Promise<Booking | null>;
    checkIn(guestId: string, roomId: string, checkInDate: Timestamp, expectedCheckOutDate: Timestamp): Promise<Booking>;
    checkOut(bookingId: string, actualCheckOutDate: Timestamp): Promise<Booking | null>;
    dashboardStats(today: Timestamp): Promise<DashboardStats>;
    deactivateStaff(principal: Principal): Promise<boolean>;
    deleteChargeItem(id: string): Promise<boolean>;
    findGuestByRoom(roomNumber: string): Promise<Guest | null>;
    generateInvoice(bookingId: string, tax: number, discount: number): Promise<Invoice | null>;
    getBooking(id: string): Promise<Booking | null>;
    getBookingByNumber(bookingNumber: string): Promise<Booking | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCharge(id: string): Promise<OutletCharge | null>;
    getChargeItem(id: string): Promise<ChargeItem | null>;
    getGuest(id: string): Promise<Guest | null>;
    getGuestLedger(bookingId: string): Promise<GuestLedger | null>;
    getInvoice(id: string): Promise<Invoice | null>;
    getInvoiceByNumber(invoiceNumber: string): Promise<Invoice | null>;
    getRoom(id: string): Promise<Room | null>;
    getRoomByNumber(number: string): Promise<Room | null>;
    getSettings(): Promise<HotelSettings | null>;
    getStaff(principal: Principal): Promise<StaffUser | null>;
    guestHistory(guestId: string): Promise<Array<Booking>>;
    isCallerAdmin(): Promise<boolean>;
    listActiveBookings(): Promise<Array<Booking>>;
    listActiveLedgers(): Promise<Array<GuestLedger>>;
    listAvailableRooms(category: RoomCategory | null): Promise<Array<Room>>;
    listBookings(): Promise<Array<Booking>>;
    listChargeItems(outletType: OutletType | null): Promise<Array<ChargeItem>>;
    listCharges(bookingId: string | null): Promise<Array<OutletCharge>>;
    listChargesByOutlet(outletType: OutletType): Promise<Array<OutletCharge>>;
    listGuests(): Promise<Array<Guest>>;
    listInvoices(status: InvoiceStatus | null): Promise<Array<Invoice>>;
    listPayments(invoiceId: string | null): Promise<Array<Payment>>;
    listRooms(): Promise<Array<Room>>;
    listRoomsByStatus(status: RoomStatus): Promise<Array<Room>>;
    listStaff(): Promise<Array<StaffUser>>;
    listTodayArrivals(today: Timestamp): Promise<Array<Booking>>;
    listTodayDepartures(today: Timestamp): Promise<Array<Booking>>;
    login(username: string, password: string): Promise<LoginResult>;
    occupancyReport(filter: ReportFilter): Promise<OccupancyReport>;
    paymentReport(filter: ReportFilter): Promise<PaymentReport>;
    recordPayment(invoiceId: string, amount: number, method: PaymentMethod): Promise<Payment | null>;
    registerGuest(guest: Guest): Promise<Guest>;
    registerStaff(staff: StaffUser): Promise<StaffUser>;
    revenueReport(filter: ReportFilter): Promise<RevenueReport>;
    saveSettings(settings: HotelSettings): Promise<HotelSettings>;
    setHousekeepingStatus(roomId: string, status: HousekeepingStatus): Promise<Room | null>;
    setRoomStatus(roomId: string, status: RoomStatus): Promise<Room | null>;
    taxReport(filter: ReportFilter): Promise<TaxReport>;
    transferRoom(bookingId: string, newRoomId: string): Promise<Booking | null>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    updateChargeItem(item: ChargeItem): Promise<ChargeItem | null>;
    updateGuest(guest: Guest): Promise<Guest | null>;
    updateInvoice(invoice: Invoice): Promise<Invoice | null>;
    updateRoom(room: Room): Promise<Room | null>;
    updateStaff(staff: StaffUser): Promise<StaffUser | null>;
    voidCharge(id: string): Promise<boolean>;
}
