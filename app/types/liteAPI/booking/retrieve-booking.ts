// LiteAPI Retrieve Booking Response Types
// Based on LiteAPI booking retrieval endpoint

// ====================================
// REQUEST WRAPPERS (API Interface)
// ====================================

export interface RetrieveBookingRequest {
  bookingId: string;
}

// ====================================
// RESPONSE WRAPPERS (API Interface)
// ====================================

export interface RetrieveBookingResponse {
  data: RetrieveBookingData;
}

// ======================================
// MAIN DATA CONTAINERS (High Level)
// ======================================

export interface RetrieveBookingData {
  // Core booking identifiers (most important)
  bookingId: string;
  clientReference: string;
  supplierBookingId: string;
  supplierBookingName: string;
  prebookId: string;

  // Supplier and status information (high importance)
  supplier: string;
  supplierId: number;
  status: string;
  hotelConfirmationCode: string;

  // Booking dates (high importance)
  checkin: string;
  checkout: string;

  // Hotel and guest information (high importance)
  hotel: Hotel;
  holder: Holder;

  // Timestamps (medium importance)
  createdAt: string;
  updatedAt: string;
  cancelledAt: string | null;
  refundedAt: string | null;
  paymentScheduledAt: string | null;

  // Policies and terms (medium importance)
  cancellationPolicies: CancellationPolicies;
  specialRemarks: string;
  optionalFees: string;
  mandatoryFees: string;
  knowBeforeYouGo: string;

  // Pricing information (high importance)
  price: number;
  commission: number;
  addonsTotalAmount: number;
  currency: string;
  sellingPrice: string;
  exchangeRate: number;
  exchangeRateUsd: number;

  // Additional pricing details (medium importance)
  distributorCommission: number;
  distributorPrice: number;
  apiCommission: number;
  clientCommission: number;
  processingFee: number;
  amountRefunded: number;
  refundType: string;

  // Add-ons and vouchers (medium importance)
  voucherCode: string;
  voucherTotalAmount: number;
  addons: any | null;
  addonsRedemptions: any | null;
  voucherId: string | null;
  voucherTransationId: string | null;

  // Guest and user information (medium importance)
  guestId: number;
  loyaltyGuestId: number;
  userId: number;
  nationality: string;
  holderTitle: string;

  // Booking details (medium importance)
  firstName: string;
  lastName: string;
  email: string;
  adults: number;
  children: string;
  childrenCount: number;

  // Payment information (medium importance)
  paymentStatus: string;
  paymentTransactionId: string;

  // Cancellation and refund details (medium importance)
  tag: string;
  lastFreeCancellationDate: string;

  // System and operational fields (lower importance)
  trackingId: string;
  remarks: string;
  hotelId: string;
  hotelName: string;
  sandbox: number;
  rebookFrom: string;
  agentId: string | null;
  cancelledBy: string | null;
}

// ======================================
// BUSINESS LOGIC TYPES (Medium Level)
// ======================================

export interface Hotel {
  hotelId: string;
  name: string;
}

export interface Holder {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface CancellationPolicies {
  cancelPolicyInfos: CancelPolicyInfo[];
  hotelRemarks: string[] | null;
  refundableTag: string;
}

// =====================================
// CORE FINANCIAL TYPES (Low Level)
// =====================================

export interface CancelPolicyInfo {
  cancelTime: string;
  amount: number;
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
