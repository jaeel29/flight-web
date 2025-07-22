import type { CitiesResponse } from '~/types/liteAPI/hotel-data/cities';
import { ref, readonly } from 'vue';

export const useCities = () => {
  const citiesCache = new Map<string, CitiesResponse>();
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const fetchCities = async (countryCode: string): Promise<CitiesResponse | null> => {
    if (!countryCode) {
      error.value = 'Country code is required';
      return null;
    }

    // Check cache first
    if (citiesCache.has(countryCode)) {
      console.log('⚡ Using cached cities for country:', countryCode);
      return citiesCache.get(countryCode)!;
    }

    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Fetching cities for country:', countryCode);
      
      const response = await $fetch<CitiesResponse>(`/api/liteapi/data/cities/${countryCode}`);
      
      console.log('✅ Cities fetched successfully:', {
        countryCode,
        citiesCount: response.data?.length || 0
      });

      // Cache the response
      citiesCache.set(countryCode, response);
      return response;

    } catch (err: any) {
      console.error('❌ Error fetching cities:', err);
      error.value = err.message || 'Failed to fetch cities';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const clearCache = (countryCode?: string) => {
    if (countryCode) {
      citiesCache.delete(countryCode);
    } else {
      citiesCache.clear();
    }
  };

  return {
    isLoading: readonly(isLoading),
    error: readonly(error),
    fetchCities,
    clearCache
  };
};