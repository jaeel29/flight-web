// Search parameters types
import type { HotelDataSearchParams } from '../hotel-data/hotels/hotels-list';

export interface HotelSearchParams {
  cityName?: string; // Made optional since we can search by other methods
  countryCode?: string; // Optional, will be auto-resolved from city
  checkin: string; // YYYY-MM-DD format
  checkout: string; // YYYY-MM-DD format
  adults: number;
  currency?: string; // Default: USD
  guestNationality?: string; // Default: US
  limit?: number; // Optional, defaults to 20 for better performance

  // New search options for hotels data
  latitude?: number;
  longitude?: number;
  placeId?: string;
  iataCode?: string;
  lastUpdatedAt?: string;
}

export interface HotelCardSearchParams {
  checkin: string;
  checkout: string;
  adults: number;
  children?: number;
  currency?: string;
  guestNationality?: string;
  countryCode?: string;
  city?: string;
}

// Export the hotel data search params for direct use
export type { HotelDataSearchParams };