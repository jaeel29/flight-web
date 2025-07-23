// LiteAPI Book Request and Response Types
// Based on https://docs.liteapi.travel/reference/post_book-book

// ====================================
// REQUEST TYPES (API Interface)
// ====================================

export interface BookRequest {
  prebookId: string;
  holder: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  guestPayment: {
    phone: string;
    method: string;
    payee_last_name: string;
    payee_first_name: string;
    last_4_digits: string;
  };
  payment: {
    method: string;
  };

}

// ====================================
// RESPONSE WRAPPERS (API Interface)
// ====================================

export interface BookResponse {
  data: BookingData;
  guestLevel: number;
  sandbox: boolean;
}

// ======================================
// MAIN DATA CONTAINERS (High Level)
// ======================================

export interface BookingData {
  // Core booking identifiers (most important)
  bookingId: string;
  clientReference: string;
  supplierBookingId?: string;
  supplierBookingName?: string;
  supplier?: string;
  supplierId?: number;
  status: string;
  hotelConfirmationCode?: string;

  // Booking dates and hotel (high importance)
  checkin: string;
  checkout: string;
  hotel?: BookingHotelInfo;

  // Room and guest information (high importance)
  bookedRooms?: BookedRoom[];
  holder?: ContactInfo;

  // Pricing information (high importance)
  price?: number;
  commission?: number;
  currency?: string;
  sellingPrice?: number;
  exchangeRate?: number;
  exchangeRateUsd?: number;

  // Policies and cancellation (medium importance)
  cancellationPolicies?: CancellationPolicy[];
  tag?: string;
  lastFreeCancellationDate?: string;

  // Add-ons and extras (medium importance)
  addonsTotalAmount?: number;
  addons?: Addon[];

  // Tracking and references (medium importance)
  guestId?: number;
  trackingId?: string;
  prebookId?: string;
  apiCommission?: number;
  userId?: number;

  // Additional details (lower importance)
  nationality?: string;
  loyaltyGuestId?: number;
  remarks?: string;

  // Status tracking (lower importance)
  createdAt?: string;
  updatedAt?: string;
  cancelledAt?: string | null;
  refundedAt?: string | null;
  cancelledBy?: string | null;
}

export interface HotelInfo {
  hotelId: string;
  name: string;
}

export interface BookingHotelInfo {
  hotelId?: string;
  name: string;
  address?: string;
  city?: string;
  country?: string;
  starRating?: number;
  imageUrl?: string;
}

export interface CancellationPolicy {
  cancelTime?: string;
  penalty?: {
    amount: number;
    currency: string;
  };
  type?: string;
  timezone?: string;
}

export interface BookedRoom {
  // Room identification
  roomId?: string;
  room_id?: string;
  mappedRoomId?: number;
  roomName?: string;
  name?: string;

  // Room type and board information
  roomType?: RoomTypeInfo;
  boardType?: string;
  boardName?: string;
  board?: string;
  boardCode?: string;

  // Guest capacity and occupancy
  adults?: number;
  children?: number;
  children_count?: number;
  childrenAges?: number[];
  quantity?: number;
  occupancy?: {
    adults: number;
    children?: number;
  };
  occupancy_number?: number;

  // Rate and pricing
  rate?: RoomRate;
  amount?: number;
  currency?: string;

  // Guest information
  firstName?: string;
  lastName?: string;
  guests?: Guest[];

  // Additional details
  remarks?: string;
}

export interface ContactInfo {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface Guest extends ContactInfo {
  occupancyNumber: number;
  remarks: string;
}

export interface Addon {
  addon: string;
  value: number;
  currency: string;
  originalValue: number;
  originalCurrency: string;
  expiryDate: string;
  addonVoucherCode: string;
  addonVoucherId: number;
  status: string;
}

// ======================================
// BUSINESS LOGIC TYPES (Medium Level)
// ======================================

export interface RoomTypeInfo {
  roomTypeId: string;
  name: string;
}

export interface RoomRate {
  rateId: string;
  retailRate: RetailRateInfo;
  cancellationPolicies: CancellationPolicies;
  maxOccupancy: number;
  remarks: string;
}

export interface RetailRateInfo {
  total: MoneyAmount;
}

export interface CancellationPolicies {
  cancelPolicyInfos: CancelPolicyInfo[];
  hotelRemarks: string[];
  refundableTag: string;
}

// =====================================
// CORE FINANCIAL TYPES (Low Level)
// =====================================

export interface CancelPolicyInfo extends MoneyAmount {
  cancelTime: string;
  type: string;
  timezone: string;
}

// ====================================
// FOUNDATIONAL TYPES (Base Level)
// ====================================

export interface MoneyAmount {
  amount: number;
  currency: string;
}