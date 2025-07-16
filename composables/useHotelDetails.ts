// composables/useHotelDetails.ts
import type { Hotel } from './useHotels';

export interface LiteAPIError {
  error: string;
  message: string;
  statusCode: number;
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

export const useHotelDetails = () => {
  // Simple in-memory cache for hotel details
  const hotelCache = new Map<string, { data: Hotel; timestamp: number }>();
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes in milliseconds

  const getHotelDetails = async (hotelId: string): Promise<Hotel> => {
    try {
      // Check if hotel is in cache and still valid
      const cached = hotelCache.get(hotelId);
      if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        console.log('🚀 Frontend: Using cached hotel details for ID:', hotelId);
        return cached.data;
      }

      console.log('🔍 Frontend: Fetching hotel details for ID:', hotelId);

      const response = await $fetch<LiteAPIHotelDetailsResponse>(`/api/hotels/${hotelId}`);

      console.log('📦 Frontend: Hotel details response received:', {
        hasData: !!response,
        hasDataField: !!response?.data,
        hotelId: response?.data?.id || 'unknown',
        hotelName: response?.data?.name || 'unknown'
      });

      // Transform liteAPI response to match our Hotel interface
      const hotelData = response.data;
      console.log('🔄 Frontend: Transforming hotel data:', {
        originalRating: hotelData.rating,
        imagesCount: hotelData.hotelImages?.length || 0,
        facilitiesCount: hotelData.hotelFacilities?.length || 0,
        hasImages: !!hotelData.hotelImages,
        hasName: !!hotelData.name,
        hasAddress: !!hotelData.address
      });

      // Validate required fields
      if (!hotelData.id || !hotelData.name) {
        console.error('❌ Frontend: Invalid hotel data - missing required fields:', {
          hasId: !!hotelData.id,
          hasName: !!hotelData.name,
          data: hotelData
        });
        throw new Error('Invalid hotel data received from API');
      }

      const transformedHotel: Hotel = {
        id: hotelData.id,
        name: hotelData.name,
        latitude: hotelData.latitude || 0,
        longitude: hotelData.longitude || 0,
        star_rating: Math.min(Math.max(Math.round(hotelData.rating || 3), 1), 5),
        address: hotelData.address || '',
        city: hotelData.city || '',
        country: hotelData.country || '',
        zip_code: '', // Not provided in liteAPI response
        main_photo_url: hotelData.hotelImages?.find(img => img.defaultImage)?.url ||
                       hotelData.hotelImages?.[0]?.url || '/images/hotels.png',
        phone: hotelData.phone || '',
        fax: hotelData.fax || '',
        email: hotelData.email || '',
        web: hotelData.web || '',
        // Transform hotelImages to photos array
        photos: hotelData.hotelImages?.map(img => img.url) || [],
        hotelFacilities: hotelData.hotelFacilities || hotelData.amenities || [],
        reviews: {
          score: hotelData.rating || 0,
          count: hotelData.reviewCount || 0,
          comments: hotelData.hotelImportantInformation || []
        }
      };

      // Cache the transformed hotel data
      hotelCache.set(hotelId, {
        data: transformedHotel,
        timestamp: Date.now()
      });

      console.log('✅ Frontend: Hotel details transformation complete:', {
        hotelId: transformedHotel.id,
        hotelName: transformedHotel.name,
        starRating: transformedHotel.star_rating,
        hasPhotos: (transformedHotel.photos?.length || 0) > 0,
        hasFacilities: (transformedHotel.hotelFacilities?.length || 0) > 0,
        cached: true
      });

      return transformedHotel;
    } catch (error: any) {
      console.error('💥 Frontend: Error fetching hotel details:', {
        hotelId: hotelId,
        error: error.message,
        statusCode: error.statusCode,
        status: error.status
      });

      // Re-throw with better error message
      const errorMessage = error.data?.message || error.message || 'Failed to fetch hotel details';
      throw new Error(errorMessage);
    }
  };

  return {
    getHotelDetails,
  };
};