// Search parameters types

export interface HotelSearchParams {
  cityName: string;
  countryCode?: string; // Optional, will be auto-resolved from city
  checkin: string; // YYYY-MM-DD format
  checkout: string; // YYYY-MM-DD format
  adults: number;
  currency?: string; // Default: USD
  guestNationality?: string; // Default: US
  limit?: number; // Optional, defaults to 20 for better performance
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