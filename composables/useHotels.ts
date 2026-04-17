// composables/useHotels.ts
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

export interface Hotel {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  star_rating: number;
  address: string;
  city: string;
  country: string;
  zip_code: string;
  main_photo_url: string;
  phone: string;
  fax: string;
  email: string;
  web: string;
  // New fields from rates API
  rates?: any[];
  minRate?: number | null;
  currency?: string;
  // Additional fields for hotel details
  photos?: string[];
  hotelFacilities?: string[];
  distance?: number;
  prices?: {
    currency: string;
    price: number;
    base_price: number;
    taxes: number;
    tax_data?: Array<{
      tax_name: string;
      tax_currency: string;
      tax_amount: number;
    }>;
  };
  rooms?: Array<{
    room_id: string;
    room_name: string;
    room_type: string;
    room_description: string;
    room_photos?: string[];
    rates?: Array<{
      rate_id: string;
      rate_name: string;
      rate_per_night: number;
      rate_currency: string;
      rate_comments?: string;
      rate_breakfast?: string;
      rate_lunch?: string;
      rate_dinner?: string;
      rate_all_inclusive?: boolean;
    }>;
  }>;
  reviews?: {
    score: number;
    count: number;
    comments?: string[];
  };
}

export interface HotelSearchResponse {
  data: Hotel[];
  total: number;
  searchParams?: {
    cityName: string;
    countryCode: string;
    checkin: string;
    checkout: string;
    adults: number;
    currency: string;
    guestNationality: string;
    limit: number;
  };
}

export const useHotels = () => {
  const searchHotels = async (params: HotelSearchParams): Promise<HotelSearchResponse> => {
    try {
      console.log('🔍 Frontend: searchHotels called with params:', JSON.stringify(params, null, 2));

      // Call our server API endpoint
      const response = await $fetch<HotelSearchResponse>('/api/hotels/search', {
        method: 'POST',
        body: params,
      });

      console.log('📦 Frontend: Server API response received:', response);
      console.log('🏨 Frontend: Hotels count:', response.data?.length || 0);

      return response;

    } catch (error: any) {
      console.error('❌ Frontend: Error calling hotels search API:', error);
      console.error('📋 Frontend: Error details:', {
        message: error.message,
        status: error.status,
        statusCode: error.statusCode,
        data: error.data
      });

      // Re-throw with a user-friendly message
      const errorMessage = error.data?.message || error.message || 'Failed to search hotels';
      throw new Error(errorMessage);
    }
  };

  const getCountries = async () => {
    try {
      const response = await $fetch('/api/hotels/countries');
      return response;
    } catch (error: any) {
      console.error('Error fetching countries:', error);
      throw new Error(error.message || 'Failed to fetch countries');
    }
  };

  const getCities = async (countryCode: string) => {
    try {
      const response = await $fetch(`/api/hotels/cities/${countryCode}`);
      return response;
    } catch (error: any) {
      console.error('Error fetching cities:', error);
      throw new Error(error.message || 'Failed to fetch cities');
    }
  };

  return {
    searchHotels,
    getCountries,
    getCities,
  };
};