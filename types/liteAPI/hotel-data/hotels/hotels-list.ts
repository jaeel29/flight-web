// LiteAPI Hotels Data Response Types
// Based on https://docs.liteapi.travel/reference/get_data-hotels

// Search parameters for the hotels data endpoint
export interface HotelDataSearchParams {
  // Search by country code
  countryCode?: string;

  // Search by coordinates
  latitude?: number;
  longitude?: number;

  // Search by place ID
  placeId?: string;

  // Search by IATA code
  iataCode?: string;

  // Last updated filter
  lastUpdatedAt?: string; // ISO 8601 format

  // Additional optional parameters
  cityName?: string;
  limit?: number;
  offset?: number;
}

export interface LiteAPIHotelsResponse {
  data: LiteAPIHotelData[];
  hotelIds: string[];
  total: number;
}

export interface LiteAPIHotelData {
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
  accessibilityAttributes?: LiteAPIAccessibilityAttributes; // Optional
  deletedAt?: string | null; // Optional
}

export interface LiteAPIAccessibilityAttributes {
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

