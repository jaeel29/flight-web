import type { CountriesResponse } from '~/types/liteAPI/hotel-data/countries';
import { ref, readonly } from 'vue';

export const useCountries = () => {
  const countries = ref<CountriesResponse | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const fetchCountries = async (): Promise<CountriesResponse | null> => {
    if (isLoading.value) return countries.value;

    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Fetching countries from liteAPI');
      
      const response = await $fetch<CountriesResponse>('/api/liteapi/data/countries');
      
      console.log('✅ Countries fetched successfully:', {
        countriesCount: response.data?.length || 0
      });

      countries.value = response;
      return response;

    } catch (err: any) {
      console.error('❌ Error fetching countries:', err);
      error.value = err.message || 'Failed to fetch countries';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const getCountryByCode = (code: string) => {
    if (!countries.value?.data) return null;
    return countries.value.data.find((country: any) => country.code === code) || null;
  };

  return {
    countries: readonly(countries),
    isLoading: readonly(isLoading),
    error: readonly(error),
    fetchCountries,
    getCountryByCode
  };
};