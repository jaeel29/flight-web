// server/api/hotels/search.post.ts

// Function to extract country code from formatted address
function extractCountryCode(formattedAddress: string): string | null {
  if (!formattedAddress) return null;

  // Country mappings from common formatted address formats
  const countryMappings: Record<string, string> = {
    'UK': 'GB',
    'United Kingdom': 'GB',
    'USA': 'US',
    'United States': 'US',
    'Canada': 'CA',
    'France': 'FR',
    'Germany': 'DE',
    'Spain': 'ES',
    'Italy': 'IT',
    'Netherlands': 'NL',
    'Belgium': 'BE',
    'Switzerland': 'CH',
    'Austria': 'AT',
    'Sweden': 'SE',
    'Norway': 'NO',
    'Denmark': 'DK',
    'Finland': 'FI',
    'Portugal': 'PT',
    'Greece': 'GR',
    'Ireland': 'IE',
    'Czech Republic': 'CZ',
    'Hungary': 'HU',
    'Poland': 'PL',
    'Turkey': 'TR',
    'Russia': 'RU',
    'Japan': 'JP',
    'China': 'CN',
    'South Korea': 'KR',
    'India': 'IN',
    'Australia': 'AU',
    'New Zealand': 'NZ',
    'Singapore': 'SG',
    'Malaysia': 'MY',
    'Thailand': 'TH',
    'Indonesia': 'ID',
    'Philippines': 'PH',
    'Vietnam': 'VN',
    'Brazil': 'BR',
    'Argentina': 'AR',
    'Chile': 'CL',
    'Mexico': 'MX',
    'Peru': 'PE',
    'Colombia': 'CO',
    'Morocco': 'MA',
    'Egypt': 'EG',
    'South Africa': 'ZA',
    'Nigeria': 'NG',
    'Kenya': 'KE',
    'Tunisia': 'TN',
    'Algeria': 'DZ',
    'UAE': 'AE',
    'United Arab Emirates': 'AE',
    'Saudi Arabia': 'SA',
    'Qatar': 'QA',
    'Kuwait': 'KW',
    'Israel': 'IL',
  };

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

// Function to resolve country code using liteAPI places endpoint
async function resolveCountryCode(cityName: string, apiKey: string): Promise<string | null> {
  if (!cityName) return null;

  try {
    console.log(`🔍 Searching for city "${cityName}" using liteAPI places endpoint...`);

    const placesResponse = await $fetch<{ data: any[] }>('https://api.liteapi.travel/v3.0/data/places', {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
        'accept': 'application/json',
      },
      query: {
        textQuery: cityName.trim()
      },
      timeout: 10000, // 10 seconds timeout
    });

        console.log('📦 Places API response:', JSON.stringify(placesResponse, null, 2));

    if (placesResponse && placesResponse.data && Array.isArray(placesResponse.data)) {
      const places = placesResponse.data;
      console.log(`🏙️ Found ${places.length} places for "${cityName}"`);

      // Find the best matching city (prioritize exact matches and cities)
      const cityPlace = places.find(place => {
        const displayName = place.displayName?.toLowerCase();
        const types = place.types || [];
        const searchCity = cityName.toLowerCase();

        // Prioritize exact matches that are cities/localities
        return displayName === searchCity && (types.includes('locality') || types.includes('political'));
      }) || places.find(place => {
        // Fallback to partial matches
        const displayName = place.displayName?.toLowerCase();
        const searchCity = cityName.toLowerCase();
        return displayName?.includes(searchCity) || searchCity.includes(displayName);
      }) || places[0]; // Use first result as last resort

      if (cityPlace) {
        console.log(`🎯 Selected place:`, JSON.stringify(cityPlace, null, 2));

        // Extract country code from formattedAddress
        const countryCode = extractCountryCode(cityPlace.formattedAddress);

        if (countryCode) {
          console.log(`✅ Resolved "${cityName}" to country code: ${countryCode}`);
          return countryCode;
        }
      }
    }

    console.log(`❌ No valid place found for "${cityName}"`);
    return null;
  } catch (error: any) {
    console.error(`💥 Error resolving country code for "${cityName}":`, error);
    return null;
  }
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const body = await readBody(event);

  console.log('📨 Server: Received search request:', JSON.stringify(body, null, 2));

  // Extract required fields
  const {
    cityName,
    checkin,
    checkout,
    adults = 2,
    currency = 'USD',
    guestNationality = 'US',
    limit = 20
  } = body;
  let { countryCode } = body;

  // Validate required fields
  if (!cityName) {
    throw createError({
      statusCode: 400,
      statusMessage: 'cityName is required',
    });
  }

  if (!checkin || !checkout) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Check-in and check-out dates are required',
    });
  }

  // Get API key and validate it first
  const apiKey = config.liteApiKey;
  const hotelsUrl = config.liteApiBaseUrl + '/data/hotels';

  // Validate API key
  if (!apiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'liteAPI key not configured',
    });
  }

  // Auto-resolve country code from city name if not provided
  if (!countryCode && cityName) {
    countryCode = await resolveCountryCode(cityName, apiKey);

    if (!countryCode) {
      throw createError({
        statusCode: 400,
        statusMessage: `Unable to resolve country for city "${cityName}". Please check the city name and try again.`,
      });
    }
  }

  console.log('🔍 Search parameters:', {
    cityName,
    countryCode,
    checkin,
    checkout,
    adults,
    currency,
    guestNationality,
    limit
  });

  console.log('🚀 Step 1: Getting hotels from liteAPI hotels endpoint');
  console.log('🌐 Hotels URL:', hotelsUrl);
  console.log('🔑 Using API key:', apiKey.substring(0, 20) + '...');

  try {
    // Step 1: Get hotels from liteAPI hotels endpoint
    const hotelsResponse = await $fetch(hotelsUrl, {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
        'accept': 'application/json',
      },
      query: {
        countryCode,
        cityName
      },
      timeout: 30000, // 30 seconds timeout
      retry: 2, // Retry 2 times on failure
      retryDelay: 1000, // 1 second delay between retries
    }) as any;

    console.log('📦 liteAPI hotels response received:', {
      hasData: !!hotelsResponse,
      type: typeof hotelsResponse,
      keys: hotelsResponse ? Object.keys(hotelsResponse) : 'none'
    });

    // Log the actual response structure for debugging
    if (hotelsResponse) {
      console.log('📄 Response structure:', JSON.stringify(hotelsResponse, null, 2));
    }

    // Handle different response formats from the hotels API
    let hotels = [];

    if (hotelsResponse && hotelsResponse.data && Array.isArray(hotelsResponse.data.hotels)) {
      hotels = hotelsResponse.data.hotels;
    } else if (hotelsResponse && Array.isArray(hotelsResponse.hotels)) {
      hotels = hotelsResponse.hotels;
    } else if (hotelsResponse && Array.isArray(hotelsResponse.data)) {
      hotels = hotelsResponse.data;
    } else if (hotelsResponse && Array.isArray(hotelsResponse)) {
      hotels = hotelsResponse;
    } else {
      console.log('❌ Unexpected response format from hotels API');
      return {
        data: [],
        total: 0,
      };
    }

    console.log('🏨 Found hotels:', hotels.length);

    if (hotels.length === 0) {
      console.log('❌ No hotels found in response');
      return {
        data: [],
        total: 0,
      };
    }

    // Transform the response to match our expected format
    console.log('🔄 Server: Transforming hotels data...');
    const transformedHotels = hotels.map((hotel: any, index: number) => {
      console.log(`🏨 Server: Processing hotel ${index + 1}:`, {
        id: hotel.id,
        name: hotel.name,
        city: hotel.city,
        stars: hotel.stars
      });

      // Handle different response formats from hotels API
      return {
        id: hotel.id || `hotel_${index}`,
        name: hotel.name || 'Unnamed Hotel',
        latitude: hotel.latitude || 0,
        longitude: hotel.longitude || 0,
        star_rating: hotel.stars || 0,
        address: hotel.address || '',
        city: hotel.city || cityName || '',
        country: hotel.country || countryCode || '',
        zip_code: hotel.zip || '',
        main_photo_url: hotel.main_photo || '/images/hotels.png',
        phone: hotel.phone || '',
        fax: hotel.fax || '',
        email: hotel.email || '',
        web: hotel.web || '',
        // Basic rate information (no rates from hotels endpoint)
        rates: [],
        minRate: null,
        currency: currency,
      };
    });

    console.log('✅ Server: Transformation complete');

    // Apply limit for better performance
    const limitedHotels = transformedHotels.slice(0, limit);

    console.log('📊 Server: Returning response:', {
      totalHotels: transformedHotels.length,
      limitedHotels: limitedHotels.length,
      limit: limit,
      firstHotel: limitedHotels[0]?.name || 'None'
    });

    return {
      data: limitedHotels,
      total: limitedHotels.length,
      searchParams: {
        cityName,
        countryCode,
        checkin,
        checkout,
        adults,
        currency,
        guestNationality,
        limit
      }
    };

  } catch (error: any) {
    console.error('💥 liteAPI rates error details:', {
      message: error.message,
      status: error.status,
      statusCode: error.statusCode,
      statusText: error.statusText,
      data: error.data,
      cause: error.cause,
      stack: error.stack?.split('\n').slice(0, 3).join('\n')
    });

    // Handle timeout errors specifically
    if (error.name === 'TimeoutError' || error.message?.includes('timeout') || error.code === 'TIMEOUT') {
      console.error('⏱️ Request timeout - liteAPI took too long to respond');
      throw createError({
        statusCode: 504,
        statusMessage: 'The hotel search is taking longer than expected. Please try again with a different city or check your search criteria.',
      });
    }

    // Provide more detailed error information
    if (error.status === 401 || error.statusCode === 401) {
      console.error('🔑 Authentication failed - check API key');
      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid API key. Please check your liteAPI key configuration.',
      });
    }

    if (error.status === 400 || error.statusCode === 400) {
      console.error('❌ Bad request - check parameters');
      throw createError({
        statusCode: 400,
        statusMessage: `liteAPI error: ${error.message || 'Invalid search parameters'}. Check city name and country code.`,
      });
    }

    if (error.status === 404 || error.statusCode === 404) {
      console.error('🔍 Not found - check endpoint URL');
      throw createError({
        statusCode: 404,
        statusMessage: 'liteAPI hotels endpoint not found. Please check the API configuration.',
      });
    }

    // Handle network errors and other timeout cases
    if (error.code === 'ECONNRESET' || error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      console.error('🌐 Network error - connection issues with liteAPI');
      throw createError({
        statusCode: 503,
        statusMessage: 'Unable to connect to the hotel search service. Please check your internet connection and try again.',
      });
    }

    console.error('🚨 Unexpected error occurred');
    throw createError({
      statusCode: error.status || error.statusCode || 500,
      statusMessage: error.message || 'Failed to search hotel rates',
    });
  }
});