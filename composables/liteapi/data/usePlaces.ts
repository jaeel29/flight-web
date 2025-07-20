import type { PlacesHotelsResponse } from '~/types/liteAPI/hotel-data/places-hotels';
import { ref, readonly } from 'vue';

export const usePlaces = () => {
  const places = ref<PlacesHotelsResponse | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const searchPlaces = async (textQuery: string): Promise<PlacesHotelsResponse | null> => {
    if (!textQuery?.trim()) {
      error.value = 'Search query is required';
      return null;
    }

    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Searching places for query:', textQuery);
      
      const response = await $fetch<PlacesHotelsResponse>('/api/liteapi/data/places', {
        query: { textQuery: textQuery.trim() }
      });
      
      console.log('✅ Places search completed:', {
        query: textQuery,
        placesCount: response.data?.length || 0
      });

      places.value = response;
      return response;

    } catch (err: any) {
      console.error('❌ Error searching places:', err);
      error.value = err.message || 'Failed to search places';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const extractCountryCode = (formattedAddress: string): string | null => {
    if (!formattedAddress) return null;

    // Country mappings from common formatted address formats
    const countryMappings: Record<string, string> = {
      'UK': 'GB', 'United Kingdom': 'GB',
      'USA': 'US', 'United States': 'US',
      'Canada': 'CA', 'France': 'FR', 'Germany': 'DE',
      'Spain': 'ES', 'Italy': 'IT', 'Netherlands': 'NL',
      'Belgium': 'BE', 'Switzerland': 'CH', 'Austria': 'AT',
      'Sweden': 'SE', 'Norway': 'NO', 'Denmark': 'DK',
      'Finland': 'FI', 'Portugal': 'PT', 'Greece': 'GR',
      'Ireland': 'IE', 'Czech Republic': 'CZ', 'Hungary': 'HU',
      'Poland': 'PL', 'Turkey': 'TR', 'Russia': 'RU',
      'Japan': 'JP', 'China': 'CN', 'South Korea': 'KR',
      'India': 'IN', 'Australia': 'AU', 'New Zealand': 'NZ',
      'Singapore': 'SG', 'Malaysia': 'MY', 'Thailand': 'TH',
      'Indonesia': 'ID', 'Philippines': 'PH', 'Vietnam': 'VN',
      'Brazil': 'BR', 'Argentina': 'AR', 'Chile': 'CL',
      'Mexico': 'MX', 'Peru': 'PE', 'Colombia': 'CO',
      'Morocco': 'MA', 'Egypt': 'EG', 'South Africa': 'ZA',
      'Nigeria': 'NG', 'Kenya': 'KE', 'Tunisia': 'TN',
      'Algeria': 'DZ', 'UAE': 'AE', 'United Arab Emirates': 'AE',
      'Saudi Arabia': 'SA', 'Qatar': 'QA', 'Kuwait': 'KW',
      'Israel': 'IL'
    };

    const addressLower = formattedAddress.toLowerCase();

    // Check for exact matches first
    for (const [country, code] of Object.entries(countryMappings)) {
      if (addressLower === country.toLowerCase()) {
        return code;
      }
    }

    // Check for partial matches
    for (const [country, code] of Object.entries(countryMappings)) {
      if (addressLower.includes(country.toLowerCase())) {
        return code;
      }
    }

    // Handle common patterns
    if (addressLower.includes(', usa') || addressLower.includes(', us')) return 'US';
    if (addressLower.includes(', canada') || addressLower.includes(', ca')) return 'CA';
    if (addressLower.includes(', uk') || addressLower.includes(', gb')) return 'GB';

    return null;
  };

  const findBestMatch = (query: string, places: PlacesHotelsResponse): any | null => {
    if (!places.data || places.data.length === 0) return null;

    const queryLower = query.toLowerCase();

    // Prioritize exact matches that are cities/localities
    const exactMatch = places.data.find((place: any) => {
      const displayName = place.displayName?.toLowerCase();
      const types = place.types || [];
      return displayName === queryLower && (types.includes('locality') || types.includes('political'));
    });

    if (exactMatch) return exactMatch;

    // Fallback to partial matches
    const partialMatch = places.data.find((place: any) => {
      const displayName = place.displayName?.toLowerCase();
      return displayName?.includes(queryLower) || queryLower.includes(displayName);
    });

    return partialMatch || places.data[0]; // Use first result as last resort
  };

  return {
    places: readonly(places),
    isLoading: readonly(isLoading),
    error: readonly(error),
    searchPlaces,
    extractCountryCode,
    findBestMatch
  };
};