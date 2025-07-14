// composables/useLiteAPI.ts
export interface LiteAPIError {
  error: string;
  message: string;
  statusCode: number;
}

export interface HotelSearchParams {
  cityName: string;
  countryCode?: string; // Optional, will be auto-resolved from city
  checkin: string; // YYYY-MM-DD format
  checkout: string; // YYYY-MM-DD format
  adults: number;
  currency?: string; // Default: USD
  guestNationality?: string; // Default: US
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

// liteAPI Hotel Details Response Interface
export interface LiteAPIHotelDetailsResponse {
  data: {
    id: string;
    name: string;
    hotelDescription: string;
    checkinCheckoutTimes: {
      checkin: string;
      checkout: string;
    };
    hotelImages: Array<{
      url: string;
      urlHd: string;
      caption: string;
      order: number;
      defaultImage: boolean;
    }>;
    address: string;
    city: string;
    country: string;
    countryCode: string;
    latitude: number;
    longitude: number;
    phone: string;
    fax: string;
    email: string;
    web: string;
    rating: number;
    reviewCount?: number;
    amenities: string[];
    hotelFacilities: string[];
    hotelImportantInformation: string[];
    accessibility: boolean;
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
  };
}

export const useLiteAPI = () => {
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

  const getHotelDetails = async (hotelId: string): Promise<Hotel> => {
    try {
      const response = await $fetch<LiteAPIHotelDetailsResponse>(`/api/hotels/${hotelId}`);

      // Transform liteAPI response to match our Hotel interface
      const hotelData = response.data;
      console.log('Original API rating:', hotelData.rating);
      const transformedHotel: Hotel = {
        id: hotelData.id,
        name: hotelData.name,
        latitude: hotelData.latitude,
        longitude: hotelData.longitude,
        star_rating: Math.min(Math.max(Math.round(hotelData.rating), 1), 5),
        address: hotelData.address,
        city: hotelData.city,
        country: hotelData.country,
        zip_code: '', // Not provided in liteAPI response
        main_photo_url: hotelData.hotelImages.find(img => img.defaultImage)?.url ||
                       hotelData.hotelImages[0]?.url || '/images/hotels.png',
        phone: hotelData.phone,
        fax: hotelData.fax,
        email: hotelData.email,
        web: hotelData.web,
        // Transform hotelImages to photos array
        photos: hotelData.hotelImages.map(img => img.url),
        hotelFacilities: hotelData.hotelFacilities || hotelData.amenities,
        reviews: {
          score: hotelData.rating,
          count: hotelData.reviewCount || 0,
          comments: hotelData.hotelImportantInformation
        }
      };

      return transformedHotel;
    } catch (error: any) {
      console.error('Error fetching hotel details:', error);
      throw new Error(error.message || 'Failed to fetch hotel details');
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
    getHotelDetails,
    getCountries,
    getCities,
  };
};