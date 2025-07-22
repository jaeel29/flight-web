import type { CurrenciesResponse } from '~/types/liteAPI/hotel-data/currencies';
import { ref, readonly } from 'vue';

export const useCurrencies = () => {
  const currencies = ref<CurrenciesResponse | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const fetchCurrencies = async (): Promise<CurrenciesResponse | null> => {
    if (isLoading.value) return currencies.value;

    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Fetching currencies from liteAPI');
      
      const response = await $fetch<CurrenciesResponse>('/api/liteapi/data/currencies');
      
      console.log('✅ Currencies fetched successfully:', {
        currenciesCount: response.data?.length || 0
      });

      currencies.value = response;
      return response;

    } catch (err: any) {
      console.error('❌ Error fetching currencies:', err);
      error.value = err.message || 'Failed to fetch currencies';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const getCurrencyByCode = (code: string) => {
    if (!currencies.value?.data) return null;
    return currencies.value.data.find(currency => currency.code === code) || null;
  };

  const getCurrenciesForCountry = (countryName: string) => {
    if (!currencies.value?.data) return [];
    return currencies.value.data.filter(currency => 
      currency.countries.some(country => 
        country.toLowerCase().includes(countryName.toLowerCase())
      )
    );
  };

  const getPopularCurrencies = () => {
    const popularCodes = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'CHF'];
    if (!currencies.value?.data) return [];
    
    return currencies.value.data.filter(currency => 
      popularCodes.includes(currency.code)
    ).sort((a, b) => {
      const indexA = popularCodes.indexOf(a.code);
      const indexB = popularCodes.indexOf(b.code);
      return indexA - indexB;
    });
  };

  const getAllCurrencyCodes = (): string[] => {
    if (!currencies.value?.data) return [];
    return currencies.value.data.map(currency => currency.code).sort();
  };

  const searchCurrencies = (searchTerm: string) => {
    if (!currencies.value?.data) return [];
    
    const searchLower = searchTerm.toLowerCase();
    return currencies.value.data.filter(currency => 
      currency.code.toLowerCase().includes(searchLower) ||
      currency.currency.toLowerCase().includes(searchLower) ||
      currency.countries.some(country => 
        country.toLowerCase().includes(searchLower)
      )
    );
  };

  return {
    currencies: readonly(currencies),
    isLoading: readonly(isLoading),
    error: readonly(error),
    fetchCurrencies,
    getCurrencyByCode,
    getCurrenciesForCountry,
    getPopularCurrencies,
    getAllCurrencyCodes,
    searchCurrencies
  };
};