import { ref } from 'vue';
import type { LiteAPIHotelsResponse } from '~/types/liteAPI/hotel-data/hotels/list-hotels';

export const useHotelSearch = () => {
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Two-step hotel search: 1) Resolve city to country, 2) Search hotels
  const searchHotels = async (params: {
    cityName: string;
    checkin: string;
    checkout: string;
    adults?: number;
    currency?: string;
    guestNationality?: string;
    limit?: number;
  }): Promise<LiteAPIHotelsResponse | null> => {
    if (!params.cityName) {
      error.value = 'City name is required';
      return null;
    }

    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Step 1: Resolving city to country code...');
      
      // Step 1: Resolve city to country code using places endpoint
      const placesResponse = await $fetch<any>('/api/liteapi/data/places', {
        method: 'GET',
        query: {
          textQuery: params.cityName,
          resolveCountry: 'true'
        }
      });

      if (!placesResponse?.countryCode) {
        throw new Error(`Unable to resolve country for city "${params.cityName}"`);
      }

      console.log(`✅ Resolved "${params.cityName}" to country: ${placesResponse.countryCode}`);
      
      console.log('🏨 Step 2: Searching hotels...');
      
      // Step 2: Search hotels with resolved country code
      const hotelSearchParams = {
        cityName: params.cityName,
        countryCode: placesResponse.countryCode,
        checkin: params.checkin,
        checkout: params.checkout,
        adults: params.adults || 2,
        currency: params.currency || 'USD',
        guestNationality: params.guestNationality || 'US',
        limit: params.limit || 20
      };

      const hotelsResponse = await $fetch<LiteAPIHotelsResponse>('/api/liteapi/data/hotels/search', {
        method: 'POST',
        body: hotelSearchParams
      });

      console.log(`✅ Found ${hotelsResponse.data?.length || 0} hotels`);
      
      return hotelsResponse;

    } catch (err: any) {
      console.error('❌ Hotel search error:', err);
      error.value = err.message || 'Failed to search hotels. Please try again.';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  // Direct hotel search when country code is already known
  const searchHotelsWithCountry = async (params: {
    cityName: string;
    countryCode: string;
    checkin: string;
    checkout: string;
    adults?: number;
    currency?: string;
    guestNationality?: string;
    limit?: number;
  }): Promise<LiteAPIHotelsResponse | null> => {
    isLoading.value = true;
    error.value = null;

    try {
      console.log('🏨 Searching hotels with known country code...');
      
      const response = await $fetch<LiteAPIHotelsResponse>('/api/liteapi/data/hotels/search', {
        method: 'POST',
        body: {
          cityName: params.cityName,
          countryCode: params.countryCode,
          checkin: params.checkin,
          checkout: params.checkout,
          adults: params.adults || 2,
          currency: params.currency || 'USD',
          guestNationality: params.guestNationality || 'US',
          limit: params.limit || 20
        }
      });

      console.log(`✅ Found ${response.data?.length || 0} hotels`);
      return response;

    } catch (err: any) {
      console.error('❌ Hotel search error:', err);
      error.value = err.message || 'Failed to search hotels. Please try again.';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  // Resolve city to country code only
  const resolveCityToCountry = async (cityName: string): Promise<{ countryCode: string; place: any } | null> => {
    if (!cityName) {
      error.value = 'City name is required';
      return null;
    }

    try {
      const response = await $fetch<any>('/api/liteapi/data/places', {
        method: 'GET',
        query: {
          textQuery: cityName,
          resolveCountry: 'true'
        }
      });

      if (response?.countryCode) {
        return {
          countryCode: response.countryCode,
          place: response.resolvedPlace
        };
      }

      return null;
    } catch (err: any) {
      console.error('❌ City resolution error:', err);
      error.value = err.message || 'Failed to resolve city to country';
      return null;
    }
  };

  const clearError = () => {
    error.value = null;
  };

  return {
    isLoading,
    error,
    searchHotels,
    searchHotelsWithCountry,
    resolveCityToCountry,
    clearError
  };
};