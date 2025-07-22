// LiteAPI Hotels Data Response Types
// Based on https://docs.liteapi.travel/reference/get_data-hotels
// This file contains types for searching and retrieving hotel data from LiteAPI

// ==========================================
// Request Interface - Search Parameters
// ==========================================

// Base interface with optional parameters that can be used with any search type
interface BaseHotelListParams {
  // Optional search parameters - at least one of the union criteria must be provided
  countryCode?: string;      // Two-letter country code (ISO 3166-1 alpha-2)
  placeId?: string;          // Unique place identifier from LiteAPI
  latitude?: number;         // Latitude coordinate (-90 to 90)
  longitude?: number;        // Longitude coordinate (-180 to 180)
  lastUpdatedAt?: string;    // ISO 8601 format timestamp for filtering by update date
  iataCode?: string;         // Three-letter IATA code (e.g., "LAX", "JFK", "CDG")
}

export type HotelListParams = BaseHotelListParams & (
  | { countryCode: string }
  | { placeId: string }
  | { latitude: number; longitude: number }
  | { lastUpdatedAt: string }
  | { iataCode: string }
);





export interface HotelsListResponse {
  data: HotelData[];
  hotelIds: string[];
  total: number;
}

export interface HotelData {
  id: string;
  name: string;
  hotelDescription: string;
  hotelTypeId: number;
  chainId: number;
  chain: string;
  currency: string;
  country: string;
  city: string;
  latitude: number;
  longitude: number;
  address: string;
  zip: string;
  main_photo: string;
  thumbnail: string;
  stars: number;
  rating?: number; // Optional as it may not always be present
  reviewCount?: number; // Optional as it may not always be present
  facilityIds?: number[]; // Optional as it may not always be present
  accessibilityAttributes?: AccessibilityAttributes; // Optional
  deletedAt?: string | null; // Optional
}

export interface AccessibilityAttributes {
  attributes: string[] | null;
  showerChair: string;
  entranceType: string;
  petFriendly: string;
  rampAngle: number;
  rampLength: number;
  entranceDoorWidth: number;
  roomMaxGuestsNumber: number;
  distanceFromTheElevatorToTheAccessibleRoom: number;
}

