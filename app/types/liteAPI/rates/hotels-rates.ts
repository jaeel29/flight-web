// Request Interface


// Base interface with all possible fields
interface BaseHotelRatesParams {
  // Mandatory fields
  currency: string;
  guestNationality: string;
  checkin: string; // YYYY-MM-DD
  checkout: string; // YYYY-MM-DD
  occupancies: Occupancy[];

  // Optional search parameters - at least one must be provided
  hotelIds?: string[];
  countryCode?: string;
  placeId?: string;
  latitude?: number;
  longitude?: number;
  lastUpdatedAt?: string;
  iataCode?: string;
}

// Union types ensuring at least one search parameter is required
export type HotelRatesParams = BaseHotelRatesParams & (
  | { hotelIds: string[] }
  | { countryCode: string }
  | { placeId: string }
  | { latitude: number; longitude: number }
  | { lastUpdatedAt: string }
  | { iataCode: string }
);

// Main Response Interface
export interface HotelRatesResponse {
  data: HotelData[];
  guestLevel: number;
  sandbox: boolean;
  weather: WeatherData[];
  sessionId?: string;
}

export interface Occupancy {
  adults?: number;
  children?: number[]; // Array of children ages
}

// Core Hotel Data Structures
export interface HotelData {
  hotelId: string;
  roomTypes: RoomType[];
  sessionId?: string;
}

export interface RoomType {
  roomTypeId: string;
  offerId: string;
  supplier: string;
  supplierId: number;
  rates: Rate[];
  offerRetailRate: PriceAmount;
  suggestedSellingPrice: SuggestedSellingPrice;
  offerInitialPrice: PriceAmount;
  priceType: string;
  rateType: string;
}

export interface Rate {
  rateId: string;
  occupancyNumber: number;
  name: string;
  maxOccupancy: number;
  adultCount: number;
  childCount: number;
  boardType: string;
  boardName: string;
  remarks: string;
  priceType: string;
  commission: Commission[];
  retailRate: RetailRate;
  cancellationPolicies: CancellationPolicies;
  paymentTypes: string[];
}

// Pricing Structures
export interface RetailRate {
  total: PriceAmount[];
  suggestedSellingPrice: SuggestedSellingPrice[];
  initialPrice: PriceAmount[];
  taxesAndFees: TaxAndFee[];
}

export interface PriceAmount {
  amount: number;
  currency: string;
}

export interface SuggestedSellingPrice extends PriceAmount {
  source: string;

}

// Policy and Financial Information
export interface CancellationPolicies {
  cancelPolicyInfos: CancelPolicyInfo[];
  hotelRemarks: string[];
  refundableTag: string;
}

export interface CancelPolicyInfo {
  cancelTime: string;
  amount: number;
  currency: string;
  type: string;
  timezone: string;
}

export interface Commission {
  amount: number;
  currency: string;
}

export interface TaxAndFee {
  included: boolean;
  description: string;
  amount: number;
  currency: string;
}

// Weather Information (Less Critical for Core Booking)
export interface WeatherData {
  dailyWeather: DailyWeather;
}

export interface DailyWeather {
  date: string;
  units: string;
  cloud_cover: CloudCover;
  humidity: Humidity;
  precipitation: Precipitation;
  temperature: TemperatureData;
  pressure: Pressure;
  wind: WindData;
}

export interface TemperatureData {
  min: number;
  max: number;
  afternoon: number;
  night: number;
  evening: number;
  morning: number;
}

export interface WindData {
  max: {
    speed: number;
    direction: number;
  };
}

export interface CloudCover {
  afternoon: number;
}

export interface Humidity {
  afternoon: number;
}

export interface Precipitation {
  total: number;
}

export interface Pressure {
  afternoon: number;
}