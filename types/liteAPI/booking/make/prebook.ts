// LiteAPI Prebook Response Types
// Based on https://docs.liteapi.travel/reference/post_book-prebook

// ====================================
// RESPONSE WRAPPERS (API Interface)
// ====================================

export interface PrebookResponse {
  data: PrebookData;
  guestLevel: number;
}


export interface PrebookRequest {
  offerId: string;
  guestInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
  };
  sessionId?: string;
  specialRequests?: string;
}

// ======================================
// MAIN DATA CONTAINERS (High Level)
// ======================================

export interface PrebookData {
  // Core booking identifiers (most important)
  prebookId: string;
  offerId: string;
  hotelId: string;

  // Currency and basic info (high importance)
  currency: string;
  termsAndConditions: string;

  // Room and rate information (high importance)
  roomTypes: RoomType[];

  // Pricing information (high importance)
  suggestedSellingPrice: number;
  commission: number;
  price: number;
  priceType: string;
  priceDifferencePercent: number;

  // Add-ons and vouchers (medium importance)
  addonsTotalAmount: number;
  voucherTotalAmount: number;
  voucherCode: string;
  addonsRequest: AddonRequest[];

  // Booking changes and flags (medium importance)
  isPackageRate: boolean | null;
  cancellationChanged: boolean;
  boardChanged: boolean;

  // Supplier and transaction details (lower importance)
  supplier: string;
  supplierId: number;
  transactionId: string;
  secretKey: string;
}

export interface RoomType {
  rates: Rate[];
}

export interface AddonRequest {
  addon: string;
  value: number;
  currency: string;
}

// ======================================
// BUSINESS LOGIC TYPES (Medium Level)
// ======================================

export interface Rate {
  // Core rate information (most important)
  rateId: string;
  name: string;
  occupancyNumber: number;
  maxOccupancy: number;
  adultCount: number;
  childCount: number;

  // Board and meal information (high importance)
  boardType: string;
  boardName: string;

  // Pricing information (high importance)
  priceType: string;
  commission: MoneyAmount[];
  retailRate: RetailRate;

  // Policies and terms (medium importance)
  cancellationPolicies: CancellationPolicies;
  paymentTypes: string[];
  remarks: string;
}

export interface RetailRate {
  total: MoneyAmount[];
  suggestedSellingPrice: SuggestedSellingPrice[];
  initialPrice: MoneyAmount | null;
  taxesAndFees: TaxAndFee[];
}

export interface CancellationPolicies {
  cancelPolicyInfos: CancelPolicyInfo[];
  hotelRemarks: string[];
  refundableTag: string;
}

// =====================================
// CORE FINANCIAL TYPES (Low Level)
// =====================================

export interface SuggestedSellingPrice extends MoneyAmount {
  source: string;
}

export interface TaxAndFee extends MoneyAmount {
  included: boolean;
  description: string;
}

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