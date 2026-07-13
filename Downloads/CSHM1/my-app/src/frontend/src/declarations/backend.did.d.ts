/* eslint-disable */

// @ts-nocheck

// This file was automatically generated and should not be modified manually.

import type { ActorMethod } from '@icp-sdk/core/agent';
import type { IDL } from '@icp-sdk/core/candid';
import type { Principal } from '@icp-sdk/core/principal';

export interface Booking {
  'id' : string,
  'status' : BookingStatus,
  'bookingNumber' : string,
  'createdAt' : Timestamp,
  'checkInDate' : Timestamp,
  'expectedCheckOutDate' : Timestamp,
  'actualCheckOutDate' : [] | [Timestamp],
  'roomId' : string,
  'guestId' : string,
}
export type BookingStatus = { 'active' : null } |
  { 'cancelled' : null } |
  { 'checkedOut' : null };
export interface ChargeItem {
  'id' : string,
  'name' : string,
  'category' : string,
  'price' : number,
}
export interface ChargeLine {
  'itemId' : string,
  'name' : string,
  'quantity' : bigint,
  'price' : number,
  'amount' : number,
}
export interface DashboardStats {
  'pendingPayments' : number,
  'occupiedRooms' : bigint,
  'vacantRooms' : bigint,
  'todayArrivals' : bigint,
  'todayDepartures' : bigint,
  'totalRevenue' : number,
}
export type Error = { 'FrontendOriginsNotConfigured' : null } |
  {
    'MixedSsoSources' : {
      'otherKeys' : Array<string>,
      'ssoKeys' : Array<string>,
    }
  } |
  { 'Stale' : { 'ageNs' : bigint } } |
  { 'MalformedCandid' : null } |
  { 'AmbiguousAttribute' : { 'field' : string, 'sources' : Array<string> } } |
  { 'NoAttributes' : null } |
  { 'UnknownNonce' : null } |
  { 'UntrustedSsoSource' : { 'domain' : string } } |
  { 'MissingField' : string } |
  { 'FrontendOriginMismatch' : { 'got' : string, 'expected' : Array<string> } };
export interface Guest {
  'id' : string,
  'guestCount' : bigint,
  'name' : string,
  'createdAt' : Timestamp,
  'createdBy' : Principal,
  'nationality' : string,
  'email' : string,
  'address' : string,
  'idProofType' : IdProofType,
  'phone' : string,
  'idProofNumber' : string,
}
export interface GuestLedger {
  'bookingId' : string,
  'roomCharges' : number,
  'otherCharges' : number,
  'guestName' : string,
  'roomNumber' : string,
  'grandTotal' : number,
  'barCharges' : number,
  'laundryCharges' : number,
  'restaurantCharges' : number,
  'spaCharges' : number,
}
export interface HotelSettings {
  'hotelName' : string,
  'email' : string,
  'invoicePrefix' : string,
  'currency' : string,
  'address' : string,
  'phone' : string,
  'invoiceFooter' : string,
  'taxRate' : number,
}
export type HousekeepingStatus = { 'clean' : null } |
  { 'dirty' : null } |
  { 'inProgress' : null };
export interface HttpHeader { 'value' : string, 'name' : string }
export interface HttpRequestResult {
  'status' : bigint,
  'body' : Uint8Array,
  'headers' : Array<HttpHeader>,
}
export type IdProofType = { 'other' : null } |
  { 'passport' : null } |
  { 'nationalId' : null } |
  { 'drivingLicense' : null };
export interface Invoice {
  'id' : string,
  'tax' : number,
  'status' : InvoiceStatus,
  'paymentMethod' : [] | [PaymentMethod],
  'bookingId' : string,
  'balance' : number,
  'roomCharges' : number,
  'createdAt' : Timestamp,
  'otherCharges' : number,
  'checkInDate' : Timestamp,
  'grandTotal' : number,
  'invoiceNumber' : string,
  'barCharges' : number,
  'discount' : number,
  'laundryCharges' : number,
  'checkOutDate' : Timestamp,
  'roomId' : string,
  'paidAmount' : number,
  'restaurantCharges' : number,
  'spaCharges' : number,
  'guestId' : string,
}
export type InvoiceStatus = { 'paid' : null } |
  { 'unpaid' : null } |
  { 'partial' : null };
export type LoginError = { 'inactive' : null } |
  { 'invalidCredentials' : null };
export type LoginResult = {
    'ok' : {
      'principal' : Principal,
      'username' : string,
      'name' : string,
      'role' : StaffRole,
    }
  } |
  { 'err' : LoginError };
export interface OccupancyReport {
  'vacantRoomNights' : bigint,
  'occupiedRoomNights' : bigint,
  'filter' : ReportFilter,
  'occupancyRate' : number,
}
export interface OutletCharge {
  'id' : string,
  'bookingId' : string,
  'createdAt' : Timestamp,
  'createdBy' : Principal,
  'totalAmount' : number,
  'outletType' : OutletType,
  'items' : Array<ChargeLine>,
  'roomId' : string,
  'guestId' : string,
}
export type OutletType = { 'bar' : null } |
  { 'resortSpa' : null } |
  { 'restaurant' : null } |
  { 'laundry' : null };
export interface Payment {
  'id' : string,
  'method' : PaymentMethod,
  'createdAt' : Timestamp,
  'invoiceId' : string,
  'receivedBy' : Principal,
  'amount' : number,
}
export type PaymentMethod = { 'upi' : null } |
  { 'card' : null } |
  { 'cash' : null } |
  { 'bankTransfer' : null };
export interface PaymentReport {
  'totalCollected' : number,
  'filter' : ReportFilter,
  'byMethod' : Array<[PaymentMethod, number]>,
}
export interface ReportFilter {
  'endDate' : Timestamp,
  'outletType' : [] | [OutletType],
  'startDate' : Timestamp,
}
export type Result = { 'ok' : null } |
  { 'err' : Error };
export interface RevenueReport {
  'filter' : ReportFilter,
  'totalRevenue' : number,
  'byOutlet' : Array<[OutletType, number]>,
}
export interface Room {
  'id' : string,
  'floor' : bigint,
  'currentGuestId' : [] | [string],
  'status' : RoomStatus,
  'currentBookingId' : [] | [string],
  'housekeepingStatus' : HousekeepingStatus,
  'rate' : number,
  'number' : string,
  'category' : RoomCategory,
}
export type RoomCategory = { 'deluxe' : null } |
  { 'presidential' : null } |
  { 'suite' : null } |
  { 'standard' : null };
export type RoomStatus = { 'occupied' : null } |
  { 'vacant' : null } |
  { 'reserved' : null } |
  { 'maintenance' : null };
export type StaffRole = { 'bar' : null } |
  { 'manager' : null } |
  { 'frontOffice' : null } |
  { 'resortSpa' : null } |
  { 'restaurant' : null } |
  { 'administrator' : null };
export interface StaffUser {
  'principal' : Principal,
  'active' : boolean,
  'name' : string,
  'role' : StaffRole,
  'email' : string,
  'phone' : string,
}
export interface TaxReport {
  'taxableRevenue' : number,
  'filter' : ReportFilter,
  'taxCollected' : number,
}
export type Timestamp = bigint;
export interface TransformationInput {
  'context' : Uint8Array,
  'response' : HttpRequestResult,
}
export interface TransformationOutput {
  'status' : bigint,
  'body' : Uint8Array,
  'headers' : Array<HttpHeader>,
}
export type UserRole = { 'admin' : null } |
  { 'user' : null } |
  { 'guest' : null };
export interface _ImmutableObjectStorageCreateCertificateResult {
  'method' : string,
  'blob_hash' : string,
}
export interface _ImmutableObjectStorageRefillInformation {
  'proposed_top_up_amount' : [] | [bigint],
}
export interface _ImmutableObjectStorageRefillResult {
  'success' : [] | [boolean],
  'topped_up_amount' : [] | [bigint],
}
export interface _SERVICE {
  '_immutableObjectStorageBlobsAreLive' : ActorMethod<
    [Array<Uint8Array>],
    Array<boolean>
  >,
  '_immutableObjectStorageBlobsToDelete' : ActorMethod<[], Array<Uint8Array>>,
  '_immutableObjectStorageConfirmBlobDeletion' : ActorMethod<
    [Array<Uint8Array>],
    undefined
  >,
  '_immutableObjectStorageCreateCertificate' : ActorMethod<
    [string],
    _ImmutableObjectStorageCreateCertificateResult
  >,
  '_immutableObjectStorageRefillCashier' : ActorMethod<
    [[] | [_ImmutableObjectStorageRefillInformation]],
    _ImmutableObjectStorageRefillResult
  >,
  '_immutableObjectStorageUpdateGatewayPrincipals' : ActorMethod<[], undefined>,
  '_initialize_access_control' : ActorMethod<[], undefined>,
  '_internet_identity_sign_in_finish' : ActorMethod<[], Result>,
  '_internet_identity_sign_in_start' : ActorMethod<[], Uint8Array>,
  'addCharge' : ActorMethod<[OutletCharge], OutletCharge>,
  'addChargeItem' : ActorMethod<[ChargeItem], ChargeItem>,
  'addRoom' : ActorMethod<[Room], Room>,
  'assignCallerUserRole' : ActorMethod<[Principal, UserRole], undefined>,
  'cancelBooking' : ActorMethod<[string], [] | [Booking]>,
  'checkIn' : ActorMethod<[string, string, Timestamp, Timestamp], Booking>,
  'checkOut' : ActorMethod<[string, Timestamp], [] | [Booking]>,
  'dashboardStats' : ActorMethod<[Timestamp], DashboardStats>,
  'deactivateStaff' : ActorMethod<[Principal], boolean>,
  'deleteChargeItem' : ActorMethod<[string], boolean>,
  'findGuestByRoom' : ActorMethod<[string], [] | [Guest]>,
  'generateInvoice' : ActorMethod<[string, number, number], [] | [Invoice]>,
  'getBooking' : ActorMethod<[string], [] | [Booking]>,
  'getBookingByNumber' : ActorMethod<[string], [] | [Booking]>,
  'getCallerUserRole' : ActorMethod<[], UserRole>,
  'getCharge' : ActorMethod<[string], [] | [OutletCharge]>,
  'getChargeItem' : ActorMethod<[string], [] | [ChargeItem]>,
  'getGuest' : ActorMethod<[string], [] | [Guest]>,
  'getGuestLedger' : ActorMethod<[string], [] | [GuestLedger]>,
  'getInvoice' : ActorMethod<[string], [] | [Invoice]>,
  'getInvoiceByNumber' : ActorMethod<[string], [] | [Invoice]>,
  'getRoom' : ActorMethod<[string], [] | [Room]>,
  'getRoomByNumber' : ActorMethod<[string], [] | [Room]>,
  'getSettings' : ActorMethod<[], [] | [HotelSettings]>,
  'getStaff' : ActorMethod<[Principal], [] | [StaffUser]>,
  'guestHistory' : ActorMethod<[string], Array<Booking>>,
  'isCallerAdmin' : ActorMethod<[], boolean>,
  'listActiveBookings' : ActorMethod<[], Array<Booking>>,
  'listActiveLedgers' : ActorMethod<[], Array<GuestLedger>>,
  'listAvailableRooms' : ActorMethod<[[] | [RoomCategory]], Array<Room>>,
  'listBookings' : ActorMethod<[], Array<Booking>>,
  'listChargeItems' : ActorMethod<[[] | [OutletType]], Array<ChargeItem>>,
  'listCharges' : ActorMethod<[[] | [string]], Array<OutletCharge>>,
  'listChargesByOutlet' : ActorMethod<[OutletType], Array<OutletCharge>>,
  'listGuests' : ActorMethod<[], Array<Guest>>,
  'listInvoices' : ActorMethod<[[] | [InvoiceStatus]], Array<Invoice>>,
  'listPayments' : ActorMethod<[[] | [string]], Array<Payment>>,
  'listRooms' : ActorMethod<[], Array<Room>>,
  'listRoomsByStatus' : ActorMethod<[RoomStatus], Array<Room>>,
  'listStaff' : ActorMethod<[], Array<StaffUser>>,
  'listTodayArrivals' : ActorMethod<[Timestamp], Array<Booking>>,
  'listTodayDepartures' : ActorMethod<[Timestamp], Array<Booking>>,
  'login' : ActorMethod<[string, string], LoginResult>,
  'occupancyReport' : ActorMethod<[ReportFilter], OccupancyReport>,
  'paymentReport' : ActorMethod<[ReportFilter], PaymentReport>,
  'recordPayment' : ActorMethod<
    [string, number, PaymentMethod],
    [] | [Payment]
  >,
  'registerGuest' : ActorMethod<[Guest], Guest>,
  'registerStaff' : ActorMethod<[StaffUser], StaffUser>,
  'revenueReport' : ActorMethod<[ReportFilter], RevenueReport>,
  'saveSettings' : ActorMethod<[HotelSettings], HotelSettings>,
  'setHousekeepingStatus' : ActorMethod<
    [string, HousekeepingStatus],
    [] | [Room]
  >,
  'setRoomStatus' : ActorMethod<[string, RoomStatus], [] | [Room]>,
  'taxReport' : ActorMethod<[ReportFilter], TaxReport>,
  'transferRoom' : ActorMethod<[string, string], [] | [Booking]>,
  'transform' : ActorMethod<[TransformationInput], TransformationOutput>,
  'updateChargeItem' : ActorMethod<[ChargeItem], [] | [ChargeItem]>,
  'updateGuest' : ActorMethod<[Guest], [] | [Guest]>,
  'updateInvoice' : ActorMethod<[Invoice], [] | [Invoice]>,
  'updateRoom' : ActorMethod<[Room], [] | [Room]>,
  'updateStaff' : ActorMethod<[StaffUser], [] | [StaffUser]>,
  'voidCharge' : ActorMethod<[string], boolean>,
}
export declare const idlService: IDL.ServiceClass;
export declare const idlInitArgs: IDL.Type[];
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];