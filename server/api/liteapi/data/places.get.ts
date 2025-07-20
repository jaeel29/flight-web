import type { PlacesHotelsResponse } from '~/types/liteAPI/hotel-data/places-hotels';

// Cache for countries data to avoid repeated API calls
let countriesCache: any[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 30 * 60 * 1000; // 30 minutes

// Function to get countries from liteAPI
async function getCountries(apiKey: string, baseUrl: string): Promise<any[]> {
  // Check cache first
  if (countriesCache && (Date.now() - cacheTimestamp) < CACHE_DURATION) {
    return countriesCache;
  }

  try {
    const response = await $fetch(`${baseUrl}/data/countries`, {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
        'accept': 'application/json',
      },
      timeout: 10000,
    });

    if (response?.data && Array.isArray(response.data)) {
      countriesCache = response.data;
      cacheTimestamp = Date.now();
      return response.data;
    }

    console.warn('⚠️ Unexpected countries API response format');
    return [];
  } catch (error) {
    console.error('💥 Error fetching countries:', error);
    return [];
  }
}

// Function to extract country code from formatted address using dynamic countries data
async function extractCountryCode(formattedAddress: string, apiKey: string, baseUrl: string): Promise<string | null> {
  if (!formattedAddress) return null;

  // Get countries from API
  const countries = await getCountries(apiKey, baseUrl);
  
  // Build dynamic mappings from countries data
  const countryMappings: Record<string, string> = {};
  
  countries.forEach(country => {
    if (country.name && country.code) {
      countryMappings[country.name] = country.code;
    }
  });

  // Add common aliases/variations
  const aliases: Record<string, string> = {
    'UK': 'GB',
    'United Kingdom': 'GB',
    'USA': 'US',
    'United States': 'US',
    'UAE': 'AE',
    'United Arab Emirates': 'AE',
  };

  // Merge aliases with dynamic mappings
  Object.assign(countryMappings, aliases);

  // Try to match the formatted address to a country
  const addressLower = formattedAddress.toLowerCase();

  // Check for exact matches first
  for (const [country, code] of Object.entries(countryMappings)) {
    if (addressLower === country.toLowerCase()) {
      return code;
    }
  }

  // Check for partial matches (e.g., "ON, Canada" contains "Canada")
  for (const [country, code] of Object.entries(countryMappings)) {
    if (addressLower.includes(country.toLowerCase())) {
      return code;
    }
  }

  // Handle common state/province patterns
  if (addressLower.includes(', usa') || addressLower.includes(', us')) return 'US';
  if (addressLower.includes(', canada') || addressLower.includes(', ca')) return 'CA';
  if (addressLower.includes(', uk') || addressLower.includes(', gb')) return 'GB';

  console.log(`⚠️ Could not extract country code from: "${formattedAddress}"`);
  return null;
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const query = getQuery(event);
  
  console.log('📨 Server: Received places request with query:', query);

  const { textQuery, resolveCountry } = query;

  if (!textQuery) {
    throw createError({
      statusCode: 400,
      statusMessage: 'textQuery parameter is required',
    });
  }

  // Validate API key
  if (!config.liteApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'liteAPI key not configured',
    });
  }

  console.log('🔍 Server: Searching places for query:', textQuery);
  console.log('🔑 Server: Using API key:', config.liteApiKey.substring(0, 20) + '...');
  console.log('🌐 Server: API URL:', `${config.liteApiBaseUrl}/data/places`);

  try {
    const response = await $fetch<PlacesHotelsResponse>(`${config.liteApiBaseUrl}/data/places`, {
      method: 'GET',
      headers: {
        'X-API-Key': config.liteApiKey,
        'accept': 'application/json',
      },
      query: {
        textQuery: textQuery
      },
      timeout: 10000, // Reduced to 10 seconds for places
      retry: 2,
      retryDelay: 1000,
    });

    console.log('📦 Server: liteAPI places response received:', {
      hasData: !!response,
      placesCount: response?.data?.length || 0
    });

    // If resolveCountry is requested, find best match and extract country code
    if (resolveCountry === 'true' && response?.data && Array.isArray(response.data)) {
      const places = response.data;
      console.log(`🏙️ Found ${places.length} places for "${textQuery}"`);

      // Find the best matching city (prioritize exact matches and cities)
      const cityPlace = places.find(place => {
        const displayName = place.displayName?.toLowerCase();
        const types = place.types || [];
        const searchCity = (textQuery as string).toLowerCase();

        // Prioritize exact matches that are cities/localities
        return displayName === searchCity && (types.includes('locality') || types.includes('political'));
      }) || places.find(place => {
        // Fallback to partial matches
        const displayName = place.displayName?.toLowerCase();
        const searchCity = (textQuery as string).toLowerCase();
        return displayName?.includes(searchCity) || searchCity.includes(displayName);
      }) || places[0]; // Use first result as last resort

      if (cityPlace) {
        console.log(`🎯 Selected place:`, JSON.stringify(cityPlace, null, 2));

        // Extract country code from formattedAddress
        const countryCode = await extractCountryCode(cityPlace.formattedAddress, config.liteApiKey, config.liteApiBaseUrl);

        if (countryCode) {
          console.log(`✅ Resolved "${textQuery}" to country code: ${countryCode}`);
          
          return {
            ...response,
            resolvedPlace: cityPlace,
            countryCode,
            textQuery
          };
        }
      }

      console.log(`❌ No valid place found for "${textQuery}"`);
      throw createError({
        statusCode: 404,
        statusMessage: `Unable to resolve country for city "${textQuery}". Please check the city name and try again.`,
      });
    }

    return response;

  } catch (error: any) {
    console.error('💥 Server: liteAPI places error:', {
      message: error.message,
      status: error.status,
      statusCode: error.statusCode,
      textQuery: textQuery
    });

    // Handle timeout errors
    if (error.name === 'TimeoutError' || error.message?.includes('timeout') || error.code === 'TIMEOUT') {
      throw createError({
        statusCode: 504,
        statusMessage: 'Places search is taking longer than expected to load. Please try again.',
      });
    }

    // Handle authentication errors
    if (error.status === 401 || error.statusCode === 401) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid API key. Please check your liteAPI key configuration.',
      });
    }

    // Handle bad requests
    if (error.status === 400 || error.statusCode === 400) {
      throw createError({
        statusCode: 400,
        statusMessage: `Invalid search query: ${textQuery}. Please check your search terms and try again.`,
      });
    }

    // Generic error fallback
    throw createError({
      statusCode: error.status || error.statusCode || 500,
      statusMessage: error.message || 'Failed to search places',
    });
  }
});