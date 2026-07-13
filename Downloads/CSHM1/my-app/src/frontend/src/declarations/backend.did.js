/* eslint-disable */

// @ts-nocheck

// This file was automatically generated and should not be modified manually.

import { IDL } from '@icp-sdk/core/candid';

export const _ImmutableObjectStorageCreateCertificateResult = IDL.Record({
  'method' : IDL.Text,
  'blob_hash' : IDL.Text,
});
export const _ImmutableObjectStorageRefillInformation = IDL.Record({
  'proposed_top_up_amount' : IDL.Opt(IDL.Nat),
});
export const _ImmutableObjectStorageRefillResult = IDL.Record({
  'success' : IDL.Opt(IDL.Bool),
  'topped_up_amount' : IDL.Opt(IDL.Nat),
});
export const Error = IDL.Variant({
  'FrontendOriginsNotConfigured' : IDL.Null,
  'MixedSsoSources' : IDL.Record({
    'otherKeys' : IDL.Vec(IDL.Text),
    'ssoKeys' : IDL.Vec(IDL.Text),
  }),
  'Stale' : IDL.Record({ 'ageNs' : IDL.Nat }),
  'MalformedCandid' : IDL.Null,
  'AmbiguousAttribute' : IDL.Record({
    'field' : IDL.Text,
    'sources' : IDL.Vec(IDL.Text),
  }),
  'NoAttributes' : IDL.Null,
  'UnknownNonce' : IDL.Null,
  'UntrustedSsoSource' : IDL.Record({ 'domain' : IDL.Text }),
  'MissingField' : IDL.Text,
  'FrontendOriginMismatch' : IDL.Record({
    'got' : IDL.Text,
    'expected' : IDL.Vec(IDL.Text),
  }),
});
export const Result = IDL.Variant({ 'ok' : IDL.Null, 'err' : Error });
export const Timestamp = IDL.Int;
export const OutletType = IDL.Variant({
  'bar' : IDL.Null,
  'resortSpa' : IDL.Null,
  'restaurant' : IDL.Null,
  'laundry' : IDL.Null,
});
export const ChargeLine = IDL.Record({
  'itemId' : IDL.Text,
  'name' : IDL.Text,
  'quantity' : IDL.Nat,
  'price' : IDL.Float64,
  'amount' : IDL.Float64,
});
export const OutletCharge = IDL.Record({
  'id' : IDL.Text,
  'bookingId' : IDL.Text,
  'createdAt' : Timestamp,
  'createdBy' : IDL.Principal,
  'totalAmount' : IDL.Float64,
  'outletType' : OutletType,
  'items' : IDL.Vec(ChargeLine),
  'roomId' : IDL.Text,
  'guestId' : IDL.Text,
});
export const ChargeItem = IDL.Record({
  'id' : IDL.Text,
  'name' : IDL.Text,
  'category' : IDL.Text,
  'price' : IDL.Float64,
});
export const RoomStatus = IDL.Variant({
  'occupied' : IDL.Null,
  'vacant' : IDL.Null,
  'reserved' : IDL.Null,
  'maintenance' : IDL.Null,
});
export const HousekeepingStatus = IDL.Variant({
  'clean' : IDL.Null,
  'dirty' : IDL.Null,
  'inProgress' : IDL.Null,
});
export const RoomCategory = IDL.Variant({
  'deluxe' : IDL.Null,
  'presidential' : IDL.Null,
  'suite' : IDL.Null,
  'standard' : IDL.Null,
});
export const Room = IDL.Record({
  'id' : IDL.Text,
  'floor' : IDL.Nat,
  'currentGuestId' : IDL.Opt(IDL.Text),
  'status' : RoomStatus,
  'currentBookingId' : IDL.Opt(IDL.Text),
  'housekeepingStatus' : HousekeepingStatus,
  'rate' : IDL.Float64,
  'number' : IDL.Text,
  'category' : RoomCategory,
});
export const UserRole = IDL.Variant({
  'admin' : IDL.Null,
  'user' : IDL.Null,
  'guest' : IDL.Null,
});
export const BookingStatus = IDL.Variant({
  'active' : IDL.Null,
  'cancelled' : IDL.Null,
  'checkedOut' : IDL.Null,
});
export const Booking = IDL.Record({
  'id' : IDL.Text,
  'status' : BookingStatus,
  'bookingNumber' : IDL.Text,
  'createdAt' : Timestamp,
  'checkInDate' : Timestamp,
  'expectedCheckOutDate' : Timestamp,
  'actualCheckOutDate' : IDL.Opt(Timestamp),
  'roomId' : IDL.Text,
  'guestId' : IDL.Text,
});
export const DashboardStats = IDL.Record({
  'pendingPayments' : IDL.Float64,
  'occupiedRooms' : IDL.Nat,
  'vacantRooms' : IDL.Nat,
  'todayArrivals' : IDL.Nat,
  'todayDepartures' : IDL.Nat,
  'totalRevenue' : IDL.Float64,
});
export const IdProofType = IDL.Variant({
  'other' : IDL.Null,
  'passport' : IDL.Null,
  'nationalId' : IDL.Null,
  'drivingLicense' : IDL.Null,
});
export const Guest = IDL.Record({
  'id' : IDL.Text,
  'guestCount' : IDL.Nat,
  'name' : IDL.Text,
  'createdAt' : Timestamp,
  'createdBy' : IDL.Principal,
  'nationality' : IDL.Text,
  'email' : IDL.Text,
  'address' : IDL.Text,
  'idProofType' : IdProofType,
  'phone' : IDL.Text,
  'idProofNumber' : IDL.Text,
});
export const InvoiceStatus = IDL.Variant({
  'paid' : IDL.Null,
  'unpaid' : IDL.Null,
  'partial' : IDL.Null,
});
export const PaymentMethod = IDL.Variant({
  'upi' : IDL.Null,
  'card' : IDL.Null,
  'cash' : IDL.Null,
  'bankTransfer' : IDL.Null,
});
export const Invoice = IDL.Record({
  'id' : IDL.Text,
  'tax' : IDL.Float64,
  'status' : InvoiceStatus,
  'paymentMethod' : IDL.Opt(PaymentMethod),
  'bookingId' : IDL.Text,
  'balance' : IDL.Float64,
  'roomCharges' : IDL.Float64,
  'createdAt' : Timestamp,
  'otherCharges' : IDL.Float64,
  'checkInDate' : Timestamp,
  'grandTotal' : IDL.Float64,
  'invoiceNumber' : IDL.Text,
  'barCharges' : IDL.Float64,
  'discount' : IDL.Float64,
  'laundryCharges' : IDL.Float64,
  'checkOutDate' : Timestamp,
  'roomId' : IDL.Text,
  'paidAmount' : IDL.Float64,
  'restaurantCharges' : IDL.Float64,
  'spaCharges' : IDL.Float64,
  'guestId' : IDL.Text,
});
export const GuestLedger = IDL.Record({
  'bookingId' : IDL.Text,
  'roomCharges' : IDL.Float64,
  'otherCharges' : IDL.Float64,
  'guestName' : IDL.Text,
  'roomNumber' : IDL.Text,
  'grandTotal' : IDL.Float64,
  'barCharges' : IDL.Float64,
  'laundryCharges' : IDL.Float64,
  'restaurantCharges' : IDL.Float64,
  'spaCharges' : IDL.Float64,
});
export const HotelSettings = IDL.Record({
  'hotelName' : IDL.Text,
  'email' : IDL.Text,
  'invoicePrefix' : IDL.Text,
  'currency' : IDL.Text,
  'address' : IDL.Text,
  'phone' : IDL.Text,
  'invoiceFooter' : IDL.Text,
  'taxRate' : IDL.Float64,
});
export const StaffRole = IDL.Variant({
  'bar' : IDL.Null,
  'manager' : IDL.Null,
  'frontOffice' : IDL.Null,
  'resortSpa' : IDL.Null,
  'restaurant' : IDL.Null,
  'administrator' : IDL.Null,
});
export const StaffUser = IDL.Record({
  'principal' : IDL.Principal,
  'active' : IDL.Bool,
  'name' : IDL.Text,
  'role' : StaffRole,
  'email' : IDL.Text,
  'phone' : IDL.Text,
});
export const Payment = IDL.Record({
  'id' : IDL.Text,
  'method' : PaymentMethod,
  'createdAt' : Timestamp,
  'invoiceId' : IDL.Text,
  'receivedBy' : IDL.Principal,
  'amount' : IDL.Float64,
});
export const LoginError = IDL.Variant({
  'inactive' : IDL.Null,
  'invalidCredentials' : IDL.Null,
});
export const LoginResult = IDL.Variant({
  'ok' : IDL.Record({
    'principal' : IDL.Principal,
    'username' : IDL.Text,
    'name' : IDL.Text,
    'role' : StaffRole,
  }),
  'err' : LoginError,
});
export const ReportFilter = IDL.Record({
  'endDate' : Timestamp,
  'outletType' : IDL.Opt(OutletType),
  'startDate' : Timestamp,
});
export const OccupancyReport = IDL.Record({
  'vacantRoomNights' : IDL.Nat,
  'occupiedRoomNights' : IDL.Nat,
  'filter' : ReportFilter,
  'occupancyRate' : IDL.Float64,
});
export const PaymentReport = IDL.Record({
  'totalCollected' : IDL.Float64,
  'filter' : ReportFilter,
  'byMethod' : IDL.Vec(IDL.Tuple(PaymentMethod, IDL.Float64)),
});
export const RevenueReport = IDL.Record({
  'filter' : ReportFilter,
  'totalRevenue' : IDL.Float64,
  'byOutlet' : IDL.Vec(IDL.Tuple(OutletType, IDL.Float64)),
});
export const TaxReport = IDL.Record({
  'taxableRevenue' : IDL.Float64,
  'filter' : ReportFilter,
  'taxCollected' : IDL.Float64,
});
export const HttpHeader = IDL.Record({ 'value' : IDL.Text, 'name' : IDL.Text });
export const HttpRequestResult = IDL.Record({
  'status' : IDL.Nat,
  'body' : IDL.Vec(IDL.Nat8),
  'headers' : IDL.Vec(HttpHeader),
});
export const TransformationInput = IDL.Record({
  'context' : IDL.Vec(IDL.Nat8),
  'response' : HttpRequestResult,
});
export const TransformationOutput = IDL.Record({
  'status' : IDL.Nat,
  'body' : IDL.Vec(IDL.Nat8),
  'headers' : IDL.Vec(HttpHeader),
});

export const idlService = IDL.Service({
  '_immutableObjectStorageBlobsAreLive' : IDL.Func(
      [IDL.Vec(IDL.Vec(IDL.Nat8))],
      [IDL.Vec(IDL.Bool)],
      ['query'],
    ),
  '_immutableObjectStorageBlobsToDelete' : IDL.Func(
      [],
      [IDL.Vec(IDL.Vec(IDL.Nat8))],
      ['query'],
    ),
  '_immutableObjectStorageConfirmBlobDeletion' : IDL.Func(
      [IDL.Vec(IDL.Vec(IDL.Nat8))],
      [],
      [],
    ),
  '_immutableObjectStorageCreateCertificate' : IDL.Func(
      [IDL.Text],
      [_ImmutableObjectStorageCreateCertificateResult],
      [],
    ),
  '_immutableObjectStorageRefillCashier' : IDL.Func(
      [IDL.Opt(_ImmutableObjectStorageRefillInformation)],
      [_ImmutableObjectStorageRefillResult],
      [],
    ),
  '_immutableObjectStorageUpdateGatewayPrincipals' : IDL.Func([], [], []),
  '_initialize_access_control' : IDL.Func([], [], []),
  '_internet_identity_sign_in_finish' : IDL.Func([], [Result], []),
  '_internet_identity_sign_in_start' : IDL.Func([], [IDL.Vec(IDL.Nat8)], []),
  'addCharge' : IDL.Func([OutletCharge], [OutletCharge], []),
  'addChargeItem' : IDL.Func([ChargeItem], [ChargeItem], []),
  'addRoom' : IDL.Func([Room], [Room], []),
  'assignCallerUserRole' : IDL.Func([IDL.Principal, UserRole], [], []),
  'cancelBooking' : IDL.Func([IDL.Text], [IDL.Opt(Booking)], []),
  'checkIn' : IDL.Func(
      [IDL.Text, IDL.Text, Timestamp, Timestamp],
      [Booking],
      [],
    ),
  'checkOut' : IDL.Func([IDL.Text, Timestamp], [IDL.Opt(Booking)], []),
  'dashboardStats' : IDL.Func([Timestamp], [DashboardStats], ['query']),
  'deactivateStaff' : IDL.Func([IDL.Principal], [IDL.Bool], []),
  'deleteChargeItem' : IDL.Func([IDL.Text], [IDL.Bool], []),
  'findGuestByRoom' : IDL.Func([IDL.Text], [IDL.Opt(Guest)], ['query']),
  'generateInvoice' : IDL.Func(
      [IDL.Text, IDL.Float64, IDL.Float64],
      [IDL.Opt(Invoice)],
      [],
    ),
  'getBooking' : IDL.Func([IDL.Text], [IDL.Opt(Booking)], ['query']),
  'getBookingByNumber' : IDL.Func([IDL.Text], [IDL.Opt(Booking)], ['query']),
  'getCallerUserRole' : IDL.Func([], [UserRole], ['query']),
  'getCharge' : IDL.Func([IDL.Text], [IDL.Opt(OutletCharge)], ['query']),
  'getChargeItem' : IDL.Func([IDL.Text], [IDL.Opt(ChargeItem)], ['query']),
  'getGuest' : IDL.Func([IDL.Text], [IDL.Opt(Guest)], ['query']),
  'getGuestLedger' : IDL.Func([IDL.Text], [IDL.Opt(GuestLedger)], ['query']),
  'getInvoice' : IDL.Func([IDL.Text], [IDL.Opt(Invoice)], ['query']),
  'getInvoiceByNumber' : IDL.Func([IDL.Text], [IDL.Opt(Invoice)], ['query']),
  'getRoom' : IDL.Func([IDL.Text], [IDL.Opt(Room)], ['query']),
  'getRoomByNumber' : IDL.Func([IDL.Text], [IDL.Opt(Room)], ['query']),
  'getSettings' : IDL.Func([], [IDL.Opt(HotelSettings)], ['query']),
  'getStaff' : IDL.Func([IDL.Principal], [IDL.Opt(StaffUser)], ['query']),
  'guestHistory' : IDL.Func([IDL.Text], [IDL.Vec(Booking)], ['query']),
  'isCallerAdmin' : IDL.Func([], [IDL.Bool], ['query']),
  'listActiveBookings' : IDL.Func([], [IDL.Vec(Booking)], ['query']),
  'listActiveLedgers' : IDL.Func([], [IDL.Vec(GuestLedger)], ['query']),
  'listAvailableRooms' : IDL.Func(
      [IDL.Opt(RoomCategory)],
      [IDL.Vec(Room)],
      ['query'],
    ),
  'listBookings' : IDL.Func([], [IDL.Vec(Booking)], ['query']),
  'listChargeItems' : IDL.Func(
      [IDL.Opt(OutletType)],
      [IDL.Vec(ChargeItem)],
      ['query'],
    ),
  'listCharges' : IDL.Func(
      [IDL.Opt(IDL.Text)],
      [IDL.Vec(OutletCharge)],
      ['query'],
    ),
  'listChargesByOutlet' : IDL.Func(
      [OutletType],
      [IDL.Vec(OutletCharge)],
      ['query'],
    ),
  'listGuests' : IDL.Func([], [IDL.Vec(Guest)], ['query']),
  'listInvoices' : IDL.Func(
      [IDL.Opt(InvoiceStatus)],
      [IDL.Vec(Invoice)],
      ['query'],
    ),
  'listPayments' : IDL.Func([IDL.Opt(IDL.Text)], [IDL.Vec(Payment)], ['query']),
  'listRooms' : IDL.Func([], [IDL.Vec(Room)], ['query']),
  'listRoomsByStatus' : IDL.Func([RoomStatus], [IDL.Vec(Room)], ['query']),
  'listStaff' : IDL.Func([], [IDL.Vec(StaffUser)], ['query']),
  'listTodayArrivals' : IDL.Func([Timestamp], [IDL.Vec(Booking)], ['query']),
  'listTodayDepartures' : IDL.Func([Timestamp], [IDL.Vec(Booking)], ['query']),
  'login' : IDL.Func([IDL.Text, IDL.Text], [LoginResult], ['query']),
  'occupancyReport' : IDL.Func([ReportFilter], [OccupancyReport], ['query']),
  'paymentReport' : IDL.Func([ReportFilter], [PaymentReport], ['query']),
  'recordPayment' : IDL.Func(
      [IDL.Text, IDL.Float64, PaymentMethod],
      [IDL.Opt(Payment)],
      [],
    ),
  'registerGuest' : IDL.Func([Guest], [Guest], []),
  'registerStaff' : IDL.Func([StaffUser], [StaffUser], []),
  'revenueReport' : IDL.Func([ReportFilter], [RevenueReport], ['query']),
  'saveSettings' : IDL.Func([HotelSettings], [HotelSettings], []),
  'setHousekeepingStatus' : IDL.Func(
      [IDL.Text, HousekeepingStatus],
      [IDL.Opt(Room)],
      [],
    ),
  'setRoomStatus' : IDL.Func([IDL.Text, RoomStatus], [IDL.Opt(Room)], []),
  'taxReport' : IDL.Func([ReportFilter], [TaxReport], ['query']),
  'transferRoom' : IDL.Func([IDL.Text, IDL.Text], [IDL.Opt(Booking)], []),
  'transform' : IDL.Func(
      [TransformationInput],
      [TransformationOutput],
      ['query'],
    ),
  'updateChargeItem' : IDL.Func([ChargeItem], [IDL.Opt(ChargeItem)], []),
  'updateGuest' : IDL.Func([Guest], [IDL.Opt(Guest)], []),
  'updateInvoice' : IDL.Func([Invoice], [IDL.Opt(Invoice)], []),
  'updateRoom' : IDL.Func([Room], [IDL.Opt(Room)], []),
  'updateStaff' : IDL.Func([StaffUser], [IDL.Opt(StaffUser)], []),
  'voidCharge' : IDL.Func([IDL.Text], [IDL.Bool], []),
});

export const idlInitArgs = [];

export const idlFactory = ({ IDL }) => {
  const _ImmutableObjectStorageCreateCertificateResult = IDL.Record({
    'method' : IDL.Text,
    'blob_hash' : IDL.Text,
  });
  const _ImmutableObjectStorageRefillInformation = IDL.Record({
    'proposed_top_up_amount' : IDL.Opt(IDL.Nat),
  });
  const _ImmutableObjectStorageRefillResult = IDL.Record({
    'success' : IDL.Opt(IDL.Bool),
    'topped_up_amount' : IDL.Opt(IDL.Nat),
  });
  const Error = IDL.Variant({
    'FrontendOriginsNotConfigured' : IDL.Null,
    'MixedSsoSources' : IDL.Record({
      'otherKeys' : IDL.Vec(IDL.Text),
      'ssoKeys' : IDL.Vec(IDL.Text),
    }),
    'Stale' : IDL.Record({ 'ageNs' : IDL.Nat }),
    'MalformedCandid' : IDL.Null,
    'AmbiguousAttribute' : IDL.Record({
      'field' : IDL.Text,
      'sources' : IDL.Vec(IDL.Text),
    }),
    'NoAttributes' : IDL.Null,
    'UnknownNonce' : IDL.Null,
    'UntrustedSsoSource' : IDL.Record({ 'domain' : IDL.Text }),
    'MissingField' : IDL.Text,
    'FrontendOriginMismatch' : IDL.Record({
      'got' : IDL.Text,
      'expected' : IDL.Vec(IDL.Text),
    }),
  });
  const Result = IDL.Variant({ 'ok' : IDL.Null, 'err' : Error });
  const Timestamp = IDL.Int;
  const OutletType = IDL.Variant({
    'bar' : IDL.Null,
    'resortSpa' : IDL.Null,
    'restaurant' : IDL.Null,
    'laundry' : IDL.Null,
  });
  const ChargeLine = IDL.Record({
    'itemId' : IDL.Text,
    'name' : IDL.Text,
    'quantity' : IDL.Nat,
    'price' : IDL.Float64,
    'amount' : IDL.Float64,
  });
  const OutletCharge = IDL.Record({
    'id' : IDL.Text,
    'bookingId' : IDL.Text,
    'createdAt' : Timestamp,
    'createdBy' : IDL.Principal,
    'totalAmount' : IDL.Float64,
    'outletType' : OutletType,
    'items' : IDL.Vec(ChargeLine),
    'roomId' : IDL.Text,
    'guestId' : IDL.Text,
  });
  const ChargeItem = IDL.Record({
    'id' : IDL.Text,
    'name' : IDL.Text,
    'category' : IDL.Text,
    'price' : IDL.Float64,
  });
  const RoomStatus = IDL.Variant({
    'occupied' : IDL.Null,
    'vacant' : IDL.Null,
    'reserved' : IDL.Null,
    'maintenance' : IDL.Null,
  });
  const HousekeepingStatus = IDL.Variant({
    'clean' : IDL.Null,
    'dirty' : IDL.Null,
    'inProgress' : IDL.Null,
  });
  const RoomCategory = IDL.Variant({
    'deluxe' : IDL.Null,
    'presidential' : IDL.Null,
    'suite' : IDL.Null,
    'standard' : IDL.Null,
  });
  const Room = IDL.Record({
    'id' : IDL.Text,
    'floor' : IDL.Nat,
    'currentGuestId' : IDL.Opt(IDL.Text),
    'status' : RoomStatus,
    'currentBookingId' : IDL.Opt(IDL.Text),
    'housekeepingStatus' : HousekeepingStatus,
    'rate' : IDL.Float64,
    'number' : IDL.Text,
    'category' : RoomCategory,
  });
  const UserRole = IDL.Variant({
    'admin' : IDL.Null,
    'user' : IDL.Null,
    'guest' : IDL.Null,
  });
  const BookingStatus = IDL.Variant({
    'active' : IDL.Null,
    'cancelled' : IDL.Null,
    'checkedOut' : IDL.Null,
  });
  const Booking = IDL.Record({
    'id' : IDL.Text,
    'status' : BookingStatus,
    'bookingNumber' : IDL.Text,
    'createdAt' : Timestamp,
    'checkInDate' : Timestamp,
    'expectedCheckOutDate' : Timestamp,
    'actualCheckOutDate' : IDL.Opt(Timestamp),
    'roomId' : IDL.Text,
    'guestId' : IDL.Text,
  });
  const DashboardStats = IDL.Record({
    'pendingPayments' : IDL.Float64,
    'occupiedRooms' : IDL.Nat,
    'vacantRooms' : IDL.Nat,
    'todayArrivals' : IDL.Nat,
    'todayDepartures' : IDL.Nat,
    'totalRevenue' : IDL.Float64,
  });
  const IdProofType = IDL.Variant({
    'other' : IDL.Null,
    'passport' : IDL.Null,
    'nationalId' : IDL.Null,
    'drivingLicense' : IDL.Null,
  });
  const Guest = IDL.Record({
    'id' : IDL.Text,
    'guestCount' : IDL.Nat,
    'name' : IDL.Text,
    'createdAt' : Timestamp,
    'createdBy' : IDL.Principal,
    'nationality' : IDL.Text,
    'email' : IDL.Text,
    'address' : IDL.Text,
    'idProofType' : IdProofType,
    'phone' : IDL.Text,
    'idProofNumber' : IDL.Text,
  });
  const InvoiceStatus = IDL.Variant({
    'paid' : IDL.Null,
    'unpaid' : IDL.Null,
    'partial' : IDL.Null,
  });
  const PaymentMethod = IDL.Variant({
    'upi' : IDL.Null,
    'card' : IDL.Null,
    'cash' : IDL.Null,
    'bankTransfer' : IDL.Null,
  });
  const Invoice = IDL.Record({
    'id' : IDL.Text,
    'tax' : IDL.Float64,
    'status' : InvoiceStatus,
    'paymentMethod' : IDL.Opt(PaymentMethod),
    'bookingId' : IDL.Text,
    'balance' : IDL.Float64,
    'roomCharges' : IDL.Float64,
    'createdAt' : Timestamp,
    'otherCharges' : IDL.Float64,
    'checkInDate' : Timestamp,
    'grandTotal' : IDL.Float64,
    'invoiceNumber' : IDL.Text,
    'barCharges' : IDL.Float64,
    'discount' : IDL.Float64,
    'laundryCharges' : IDL.Float64,
    'checkOutDate' : Timestamp,
    'roomId' : IDL.Text,
    'paidAmount' : IDL.Float64,
    'restaurantCharges' : IDL.Float64,
    'spaCharges' : IDL.Float64,
    'guestId' : IDL.Text,
  });
  const GuestLedger = IDL.Record({
    'bookingId' : IDL.Text,
    'roomCharges' : IDL.Float64,
    'otherCharges' : IDL.Float64,
    'guestName' : IDL.Text,
    'roomNumber' : IDL.Text,
    'grandTotal' : IDL.Float64,
    'barCharges' : IDL.Float64,
    'laundryCharges' : IDL.Float64,
    'restaurantCharges' : IDL.Float64,
    'spaCharges' : IDL.Float64,
  });
  const HotelSettings = IDL.Record({
    'hotelName' : IDL.Text,
    'email' : IDL.Text,
    'invoicePrefix' : IDL.Text,
    'currency' : IDL.Text,
    'address' : IDL.Text,
    'phone' : IDL.Text,
    'invoiceFooter' : IDL.Text,
    'taxRate' : IDL.Float64,
  });
  const StaffRole = IDL.Variant({
    'bar' : IDL.Null,
    'manager' : IDL.Null,
    'frontOffice' : IDL.Null,
    'resortSpa' : IDL.Null,
    'restaurant' : IDL.Null,
    'administrator' : IDL.Null,
  });
  const StaffUser = IDL.Record({
    'principal' : IDL.Principal,
    'active' : IDL.Bool,
    'name' : IDL.Text,
    'role' : StaffRole,
    'email' : IDL.Text,
    'phone' : IDL.Text,
  });
  const Payment = IDL.Record({
    'id' : IDL.Text,
    'method' : PaymentMethod,
    'createdAt' : Timestamp,
    'invoiceId' : IDL.Text,
    'receivedBy' : IDL.Principal,
    'amount' : IDL.Float64,
  });
  const LoginError = IDL.Variant({
    'inactive' : IDL.Null,
    'invalidCredentials' : IDL.Null,
  });
  const LoginResult = IDL.Variant({
    'ok' : IDL.Record({
      'principal' : IDL.Principal,
      'username' : IDL.Text,
      'name' : IDL.Text,
      'role' : StaffRole,
    }),
    'err' : LoginError,
  });
  const ReportFilter = IDL.Record({
    'endDate' : Timestamp,
    'outletType' : IDL.Opt(OutletType),
    'startDate' : Timestamp,
  });
  const OccupancyReport = IDL.Record({
    'vacantRoomNights' : IDL.Nat,
    'occupiedRoomNights' : IDL.Nat,
    'filter' : ReportFilter,
    'occupancyRate' : IDL.Float64,
  });
  const PaymentReport = IDL.Record({
    'totalCollected' : IDL.Float64,
    'filter' : ReportFilter,
    'byMethod' : IDL.Vec(IDL.Tuple(PaymentMethod, IDL.Float64)),
  });
  const RevenueReport = IDL.Record({
    'filter' : ReportFilter,
    'totalRevenue' : IDL.Float64,
    'byOutlet' : IDL.Vec(IDL.Tuple(OutletType, IDL.Float64)),
  });
  const TaxReport = IDL.Record({
    'taxableRevenue' : IDL.Float64,
    'filter' : ReportFilter,
    'taxCollected' : IDL.Float64,
  });
  const HttpHeader = IDL.Record({ 'value' : IDL.Text, 'name' : IDL.Text });
  const HttpRequestResult = IDL.Record({
    'status' : IDL.Nat,
    'body' : IDL.Vec(IDL.Nat8),
    'headers' : IDL.Vec(HttpHeader),
  });
  const TransformationInput = IDL.Record({
    'context' : IDL.Vec(IDL.Nat8),
    'response' : HttpRequestResult,
  });
  const TransformationOutput = IDL.Record({
    'status' : IDL.Nat,
    'body' : IDL.Vec(IDL.Nat8),
    'headers' : IDL.Vec(HttpHeader),
  });
  
  return IDL.Service({
    '_immutableObjectStorageBlobsAreLive' : IDL.Func(
        [IDL.Vec(IDL.Vec(IDL.Nat8))],
        [IDL.Vec(IDL.Bool)],
        ['query'],
      ),
    '_immutableObjectStorageBlobsToDelete' : IDL.Func(
        [],
        [IDL.Vec(IDL.Vec(IDL.Nat8))],
        ['query'],
      ),
    '_immutableObjectStorageConfirmBlobDeletion' : IDL.Func(
        [IDL.Vec(IDL.Vec(IDL.Nat8))],
        [],
        [],
      ),
    '_immutableObjectStorageCreateCertificate' : IDL.Func(
        [IDL.Text],
        [_ImmutableObjectStorageCreateCertificateResult],
        [],
      ),
    '_immutableObjectStorageRefillCashier' : IDL.Func(
        [IDL.Opt(_ImmutableObjectStorageRefillInformation)],
        [_ImmutableObjectStorageRefillResult],
        [],
      ),
    '_immutableObjectStorageUpdateGatewayPrincipals' : IDL.Func([], [], []),
    '_initialize_access_control' : IDL.Func([], [], []),
    '_internet_identity_sign_in_finish' : IDL.Func([], [Result], []),
    '_internet_identity_sign_in_start' : IDL.Func([], [IDL.Vec(IDL.Nat8)], []),
    'addCharge' : IDL.Func([OutletCharge], [OutletCharge], []),
    'addChargeItem' : IDL.Func([ChargeItem], [ChargeItem], []),
    'addRoom' : IDL.Func([Room], [Room], []),
    'assignCallerUserRole' : IDL.Func([IDL.Principal, UserRole], [], []),
    'cancelBooking' : IDL.Func([IDL.Text], [IDL.Opt(Booking)], []),
    'checkIn' : IDL.Func(
        [IDL.Text, IDL.Text, Timestamp, Timestamp],
        [Booking],
        [],
      ),
    'checkOut' : IDL.Func([IDL.Text, Timestamp], [IDL.Opt(Booking)], []),
    'dashboardStats' : IDL.Func([Timestamp], [DashboardStats], ['query']),
    'deactivateStaff' : IDL.Func([IDL.Principal], [IDL.Bool], []),
    'deleteChargeItem' : IDL.Func([IDL.Text], [IDL.Bool], []),
    'findGuestByRoom' : IDL.Func([IDL.Text], [IDL.Opt(Guest)], ['query']),
    'generateInvoice' : IDL.Func(
        [IDL.Text, IDL.Float64, IDL.Float64],
        [IDL.Opt(Invoice)],
        [],
      ),
    'getBooking' : IDL.Func([IDL.Text], [IDL.Opt(Booking)], ['query']),
    'getBookingByNumber' : IDL.Func([IDL.Text], [IDL.Opt(Booking)], ['query']),
    'getCallerUserRole' : IDL.Func([], [UserRole], ['query']),
    'getCharge' : IDL.Func([IDL.Text], [IDL.Opt(OutletCharge)], ['query']),
    'getChargeItem' : IDL.Func([IDL.Text], [IDL.Opt(ChargeItem)], ['query']),
    'getGuest' : IDL.Func([IDL.Text], [IDL.Opt(Guest)], ['query']),
    'getGuestLedger' : IDL.Func([IDL.Text], [IDL.Opt(GuestLedger)], ['query']),
    'getInvoice' : IDL.Func([IDL.Text], [IDL.Opt(Invoice)], ['query']),
    'getInvoiceByNumber' : IDL.Func([IDL.Text], [IDL.Opt(Invoice)], ['query']),
    'getRoom' : IDL.Func([IDL.Text], [IDL.Opt(Room)], ['query']),
    'getRoomByNumber' : IDL.Func([IDL.Text], [IDL.Opt(Room)], ['query']),
    'getSettings' : IDL.Func([], [IDL.Opt(HotelSettings)], ['query']),
    'getStaff' : IDL.Func([IDL.Principal], [IDL.Opt(StaffUser)], ['query']),
    'guestHistory' : IDL.Func([IDL.Text], [IDL.Vec(Booking)], ['query']),
    'isCallerAdmin' : IDL.Func([], [IDL.Bool], ['query']),
    'listActiveBookings' : IDL.Func([], [IDL.Vec(Booking)], ['query']),
    'listActiveLedgers' : IDL.Func([], [IDL.Vec(GuestLedger)], ['query']),
    'listAvailableRooms' : IDL.Func(
        [IDL.Opt(RoomCategory)],
        [IDL.Vec(Room)],
        ['query'],
      ),
    'listBookings' : IDL.Func([], [IDL.Vec(Booking)], ['query']),
    'listChargeItems' : IDL.Func(
        [IDL.Opt(OutletType)],
        [IDL.Vec(ChargeItem)],
        ['query'],
      ),
    'listCharges' : IDL.Func(
        [IDL.Opt(IDL.Text)],
        [IDL.Vec(OutletCharge)],
        ['query'],
      ),
    'listChargesByOutlet' : IDL.Func(
        [OutletType],
        [IDL.Vec(OutletCharge)],
        ['query'],
      ),
    'listGuests' : IDL.Func([], [IDL.Vec(Guest)], ['query']),
    'listInvoices' : IDL.Func(
        [IDL.Opt(InvoiceStatus)],
        [IDL.Vec(Invoice)],
        ['query'],
      ),
    'listPayments' : IDL.Func(
        [IDL.Opt(IDL.Text)],
        [IDL.Vec(Payment)],
        ['query'],
      ),
    'listRooms' : IDL.Func([], [IDL.Vec(Room)], ['query']),
    'listRoomsByStatus' : IDL.Func([RoomStatus], [IDL.Vec(Room)], ['query']),
    'listStaff' : IDL.Func([], [IDL.Vec(StaffUser)], ['query']),
    'listTodayArrivals' : IDL.Func([Timestamp], [IDL.Vec(Booking)], ['query']),
    'listTodayDepartures' : IDL.Func(
        [Timestamp],
        [IDL.Vec(Booking)],
        ['query'],
      ),
    'login' : IDL.Func([IDL.Text, IDL.Text], [LoginResult], ['query']),
    'occupancyReport' : IDL.Func([ReportFilter], [OccupancyReport], ['query']),
    'paymentReport' : IDL.Func([ReportFilter], [PaymentReport], ['query']),
    'recordPayment' : IDL.Func(
        [IDL.Text, IDL.Float64, PaymentMethod],
        [IDL.Opt(Payment)],
        [],
      ),
    'registerGuest' : IDL.Func([Guest], [Guest], []),
    'registerStaff' : IDL.Func([StaffUser], [StaffUser], []),
    'revenueReport' : IDL.Func([ReportFilter], [RevenueReport], ['query']),
    'saveSettings' : IDL.Func([HotelSettings], [HotelSettings], []),
    'setHousekeepingStatus' : IDL.Func(
        [IDL.Text, HousekeepingStatus],
        [IDL.Opt(Room)],
        [],
      ),
    'setRoomStatus' : IDL.Func([IDL.Text, RoomStatus], [IDL.Opt(Room)], []),
    'taxReport' : IDL.Func([ReportFilter], [TaxReport], ['query']),
    'transferRoom' : IDL.Func([IDL.Text, IDL.Text], [IDL.Opt(Booking)], []),
    'transform' : IDL.Func(
        [TransformationInput],
        [TransformationOutput],
        ['query'],
      ),
    'updateChargeItem' : IDL.Func([ChargeItem], [IDL.Opt(ChargeItem)], []),
    'updateGuest' : IDL.Func([Guest], [IDL.Opt(Guest)], []),
    'updateInvoice' : IDL.Func([Invoice], [IDL.Opt(Invoice)], []),
    'updateRoom' : IDL.Func([Room], [IDL.Opt(Room)], []),
    'updateStaff' : IDL.Func([StaffUser], [IDL.Opt(StaffUser)], []),
    'voidCharge' : IDL.Func([IDL.Text], [IDL.Bool], []),
  });
};

export const init = ({ IDL }) => { return []; };