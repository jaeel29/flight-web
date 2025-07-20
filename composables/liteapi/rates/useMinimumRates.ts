import type { MinimumRateHotelsResponse } from '~/types/liteAPI/search/minimum-hotels-rates';
import { ref, readonly } from 'vue';

export interface MinimumRatesRequest {
  currency?: string;
  guestNationality?: string;
  checkin: string; // YYYY-MM-DD
  checkout: string; // YYYY-MM-DD
  countryCode: string;
  occupancies?: Array<{
    adults: number;
    children?: number;
  }>;
}

export const useMinimumRates = () => {
  const minimumRates = ref<MinimumRateHotelsResponse | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const fetchMinimumRates = async (params: MinimumRatesRequest): Promise<MinimumRateHotelsResponse | null> => {
    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Fetching minimum hotel rates with params:', JSON.stringify(params, null, 2));

      const response = await $fetch<MinimumRateHotelsResponse>('/api/liteapi/rates/minimum', {
        method: 'POST',
        body: params,
      });

      console.log('✅ Minimum rates fetched successfully:', {
        hotelsCount: response.data?.length || 0,
        sandbox: response.sandbox
      });

      minimumRates.value = response;
      return response;

    } catch (err: any) {
      console.error('❌ Error fetching minimum rates:', err);
      error.value = err.message || 'Failed to fetch minimum rates';
      minimumRates.value = null;
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const getMinimumRateForHotel = (hotelId: string) => {
    if (!minimumRates.value?.data) return null;
    return minimumRates.value.data.find(hotel => hotel.hotelId === hotelId) || null;
  };

  const getAllHotelRates = () => {
    return minimumRates.value?.data || [];
  };

  const getHotelsUnderPrice = (maxPrice: number) => {
    if (!minimumRates.value?.data) return [];
    return minimumRates.value.data.filter(hotel => hotel.price <= maxPrice);
  };

  const getHotelsPriceRange = (minPrice: number, maxPrice: number) => {
    if (!minimumRates.value?.data) return [];
    return minimumRates.value.data.filter(hotel => 
      hotel.price >= minPrice && hotel.price <= maxPrice
    );
  };

  const sortByPrice = (ascending: boolean = true) => {
    if (!minimumRates.value?.data) return [];
    return [...minimumRates.value.data].sort((a, b) => {
      return ascending ? a.price - b.price : b.price - a.price;
    });
  };

  const sortBySuggestedPrice = (ascending: boolean = true) => {
    if (!minimumRates.value?.data) return [];
    return [...minimumRates.value.data].sort((a, b) => {
      return ascending ? a.suggestedSellingPrice - b.suggestedSellingPrice : 
                        b.suggestedSellingPrice - a.suggestedSellingPrice;
    });
  };

  const getAveragePrice = (): number => {
    if (!minimumRates.value?.data || minimumRates.value.data.length === 0) return 0;
    
    const totalPrice = minimumRates.value.data.reduce((sum, hotel) => sum + hotel.price, 0);
    return Math.round((totalPrice / minimumRates.value.data.length) * 100) / 100;
  };

  const getPriceStatistics = () => {
    if (!minimumRates.value?.data || minimumRates.value.data.length === 0) {
      return { min: 0, max: 0, average: 0, count: 0 };
    }

    const prices = minimumRates.value.data.map(hotel => hotel.price);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const average = getAveragePrice();
    const count = prices.length;

    return { min, max, average, count };
  };

  const clearRates = () => {
    minimumRates.value = null;
    error.value = null;
  };

  return {
    minimumRates: readonly(minimumRates),
    isLoading: readonly(isLoading),
    error: readonly(error),
    fetchMinimumRates,
    getMinimumRateForHotel,
    getAllHotelRates,
    getHotelsUnderPrice,
    getHotelsPriceRange,
    sortByPrice,
    sortBySuggestedPrice,
    getAveragePrice,
    getPriceStatistics,
    clearRates
  };
};