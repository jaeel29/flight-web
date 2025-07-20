import type { LiteAPIHotelsResponse } from '~/types/liteAPI/hotel-data/hotels/list-hotels';
import type { HotelSearchParams } from '~/types/liteAPI/search-params';
import { ref, readonly } from 'vue';

export const useHotelsSearch = () => {
  const hotels = ref<LiteAPIHotelsResponse | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const searchParams = ref<HotelSearchParams | null>(null);

  const searchHotels = async (params: HotelSearchParams): Promise<LiteAPIHotelsResponse | null> => {
    isLoading.value = true;
    error.value = null;
    searchParams.value = params;

    try {
      console.log('🔍 Searching hotels with params:', JSON.stringify(params, null, 2));

      const response = await $fetch<LiteAPIHotelsResponse>('/api/liteapi/data/hotels/search', {
        method: 'POST',
        body: params,
      });

      console.log('✅ Hotels search completed:', {
        hotelsCount: response.data?.length || 0,
        searchLocation: params.cityName
      });

      hotels.value = response;
      return response;

    } catch (err: any) {
      console.error('❌ Error searching hotels:', err);
      error.value = err.message || 'Failed to search hotels';
      hotels.value = null;
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const getHotelById = (hotelId: string) => {
    if (!hotels.value?.data) return null;
    return hotels.value.data.find(hotel => hotel.id === hotelId) || null;
  };

  const filterHotelsByRating = (minRating: number) => {
    if (!hotels.value?.data) return [];
    return hotels.value.data.filter(hotel => (hotel.rating || 0) >= minRating);
  };

  const filterHotelsByStars = (minStars: number) => {
    if (!hotels.value?.data) return [];
    return hotels.value.data.filter(hotel => (hotel.stars || 0) >= minStars);
  };

  const sortHotelsByPrice = (ascending: boolean = true) => {
    if (!hotels.value?.data) return [];
    return [...hotels.value.data].sort((a, b) => {
      const priceA = 0; // Price will come from rates API
      const priceB = 0; // Price will come from rates API
      return ascending ? priceA - priceB : priceB - priceA;
    });
  };

  const sortHotelsByRating = (ascending: boolean = false) => {
    if (!hotels.value?.data) return [];
    return [...hotels.value.data].sort((a, b) => {
      const ratingA = a.rating || 0;
      const ratingB = b.rating || 0;
      return ascending ? ratingA - ratingB : ratingB - ratingA;
    });
  };

  const clearResults = () => {
    hotels.value = null;
    searchParams.value = null;
    error.value = null;
  };

  return {
    hotels: readonly(hotels),
    isLoading: readonly(isLoading),
    error: readonly(error),
    searchParams: readonly(searchParams),
    searchHotels,
    getHotelById,
    filterHotelsByRating,
    filterHotelsByStars,
    sortHotelsByPrice,
    sortHotelsByRating,
    clearResults
  };
};