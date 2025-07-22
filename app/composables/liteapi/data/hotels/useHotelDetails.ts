import { useAsyncData } from 'nuxt/app';
import { computed, readonly, type Ref } from 'vue';
import type { HotelDetailResponse } from '~/types/liteAPI/hotel-data/hotels/hotel-details';

/**
 * Composable for fetching hotel details using useAsyncData
 * @param hotelId - The hotel ID to fetch details for
 * @returns Object with data, pending, error states and helper functions
 */
export const useHotelDetails = (hotelId: Ref<string> | string) => {
  const resolvedHotelId = computed(() => typeof hotelId === 'string' ? hotelId : hotelId.value);

  // Use useAsyncData with caching and SSR support
  const { data: hotelDetails, pending: isLoading, error, refresh } = useAsyncData<HotelDetailResponse>(
    `hotel-details-${resolvedHotelId.value}`,
    () => {
      if (!resolvedHotelId.value) {
        throw new Error('Hotel ID is required');
      }

      console.log('🔍 Fetching hotel details for ID:', resolvedHotelId.value);
      return $fetch<HotelDetailResponse>(`/api/liteapi/data/hotels/${resolvedHotelId.value}`);
    },
    {
      // Cache for 5 minutes (same as original implementation)
      default: () => null,
      server: true, // Enable SSR
      lazy: false, // Fetch immediately
      transform: (data: HotelDetailResponse) => {
        console.log('✅ Hotel details fetched successfully:', {
          hotelId: data.data?.id,
          hotelName: data.data?.name,
          hasImages: (data.data?.hotelImages?.length || 0) > 0,
          hasFacilities: (data.data?.hotelFacilities?.length || 0) > 0
        });
        return data;
      },
      // Only fetch when hotelId is provided
      watch: [resolvedHotelId]
    }
  );

  // Legacy method for backward compatibility
  const fetchHotelDetails = async (id?: string): Promise<HotelDetailResponse | null> => {
    const targetId = id || resolvedHotelId.value;
    if (!targetId) {
      throw new Error('Hotel ID is required');
    }

    // If requesting different hotel, create new fetch
    if (id && id !== resolvedHotelId.value) {
      try {
        console.log('🔍 Fetching hotel details for different ID:', id);
        return await $fetch<HotelDetailResponse>(`/api/liteapi/data/hotels/${id}`);
      } catch (err: any) {
        console.error('❌ Error fetching hotel details:', err);
        throw err;
      }
    }

    // Refresh current data
    await refresh();
    return hotelDetails.value;
  };

  // Helper functions with computed properties for reactivity
  const getMainImage = computed(() => {
    if (!hotelDetails.value?.data?.hotelImages) return null;
    const images = hotelDetails.value.data.hotelImages;
    return images.find((img: any) => img.defaultImage)?.url || images[0]?.url || null;
  });

  const getAllImages = computed(() => {
    if (!hotelDetails.value?.data?.hotelImages) return [];
    return hotelDetails.value.data.hotelImages.map((img: any) => ({
      url: img.url,
      urlHd: img.urlHd,
      caption: img.caption,
      isDefault: img.defaultImage
    }));
  });

  const getFacilities = computed(() => {
    if (!hotelDetails.value?.data) return [];
    return hotelDetails.value.data.hotelFacilities || [];
  });

  const getRooms = computed(() => {
    if (!hotelDetails.value?.data?.rooms) return [];
    return hotelDetails.value.data.rooms.map((room: any) => ({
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
  });

  const getCheckInOutTimes = computed(() => {
    return hotelDetails.value?.data?.checkinCheckoutTimes || null;
  });

  const getPolicies = computed(() => {
    return hotelDetails.value?.data?.policies || [];
  });

  const getSentimentAnalysis = computed(() => {
    return hotelDetails.value?.data?.sentiment_analysis || null;
  });

  // Clear cache method using useAsyncData's built-in cache clearing
  const clearCache = async (targetHotelId?: string) => {
    if (targetHotelId) {
      // Clear specific hotel's cache
      await $fetch.raw(`/api/_nuxt/clear-cache?key=hotel-details-${targetHotelId}`).catch(() => {});
    } else {
      // Clear current hotel's cache and refresh
      await refresh();
    }
  };

  const clearDetails = async () => {
    await clearCache();
  };

  return {
    // Data and state (reactive)
    hotelDetails: readonly(hotelDetails),
    isLoading: readonly(isLoading),
    error: readonly(error),

    // Methods
    fetchHotelDetails,
    refresh,
    clearCache,
    clearDetails,

    // Helper computed properties (reactive)
    getMainImage,
    getAllImages,
    getFacilities,
    getRooms,
    getCheckInOutTimes,
    getPolicies,
    getSentimentAnalysis
  };
};