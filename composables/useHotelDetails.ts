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

  return {
    getHotelDetails,
  };
}; 