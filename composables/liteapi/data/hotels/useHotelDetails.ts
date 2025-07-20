import { readonly, ref } from 'vue';

import type { HotelDetailResponse } from '~/types/liteAPI/hotel-data/hotels/hotel-details';

export const useHotelDetails = () => {
  const hotelDetails = ref<HotelDetailResponse | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Client-side cache for hotel details
  const detailsCache = new Map<string, { data: HotelDetailResponse; timestamp: number }>();
  const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  const fetchHotelDetails = async (hotelId: string): Promise<HotelDetailResponse | null> => {
    if (!hotelId) {
      error.value = 'Hotel ID is required';
      return null;
    }

    // Check cache first
    const cached = detailsCache.get(hotelId);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log('⚡ Using cached hotel details for ID:', hotelId);
      hotelDetails.value = cached.data;
      return cached.data;
    }

    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Fetching hotel details for ID:', hotelId);

      const response = await $fetch<HotelDetailResponse>(`/api/liteapi/data/hotels/${hotelId}`);

      console.log('✅ Hotel details fetched successfully:', {
        hotelId: response.data?.id,
        hotelName: response.data?.name,
        hasImages: (response.data?.hotelImages?.length || 0) > 0,
        hasFacilities: (response.data?.hotelFacilities?.length || 0) > 0
      });

      // Cache the response
      detailsCache.set(hotelId, {
        data: response,
        timestamp: Date.now()
      });

      hotelDetails.value = response;
      return response;

    } catch (err: any) {
      console.error('❌ Error fetching hotel details:', err);
      error.value = err.message || 'Failed to fetch hotel details';
      hotelDetails.value = null;
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const getMainImage = () => {
    if (!hotelDetails.value?.data?.hotelImages) return null;
    const images = hotelDetails.value.data.hotelImages;
    return images.find(img => img.defaultImage)?.url || images[0]?.url || null;
  };

  const getAllImages = () => {
    if (!hotelDetails.value?.data?.hotelImages) return [];
    return hotelDetails.value.data.hotelImages.map(img => ({
      url: img.url,
      urlHd: img.urlHd,
      caption: img.caption,
      isDefault: img.defaultImage
    }));
  };

  const getFacilities = () => {
    if (!hotelDetails.value?.data) return [];
    return hotelDetails.value.data.hotelFacilities || [];
  };

  const getRooms = () => {
    if (!hotelDetails.value?.data?.rooms) return [];
    return hotelDetails.value.data.rooms.map(room => ({
      id: room.id,
      name: room.roomName,
      description: room.description,
      maxOccupancy: room.maxOccupancy,
      maxAdults: room.maxAdults,
      maxChildren: room.maxChildren,
      roomSize: room.roomSizeSquare,
      roomSizeUnit: room.roomSizeUnit,
      bedTypes: room.bedTypes,
      amenities: room.roomAmenities,
      photos: room.photos
    }));
  };

  const getCheckInOutTimes = () => {
    return hotelDetails.value?.data?.checkinCheckoutTimes || null;
  };

  const getPolicies = () => {
    return hotelDetails.value?.data?.policies || [];
  };

  const getSentimentAnalysis = () => {
    return hotelDetails.value?.data?.sentiment_analysis || null;
  };

  const clearCache = (hotelId?: string) => {
    if (hotelId) {
      detailsCache.delete(hotelId);
    } else {
      detailsCache.clear();
    }
  };

  const clearDetails = () => {
    hotelDetails.value = null;
    error.value = null;
  };

  return {
    hotelDetails: readonly(hotelDetails),
    isLoading: readonly(isLoading),
    error: readonly(error),
    fetchHotelDetails,
    getMainImage,
    getAllImages,
    getFacilities,
    getRooms,
    getCheckInOutTimes,
    getPolicies,
    getSentimentAnalysis,
    clearCache,
    clearDetails
  };
};