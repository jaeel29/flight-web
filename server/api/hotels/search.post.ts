// server/api/hotels/search.post.ts

// City to country code mapping for major cities
const cityToCountryMapping: Record<string, string> = {
  'london': 'GB',
  'paris': 'FR',
  'tokyo': 'JP',
  'new york': 'US',
  'los angeles': 'US',
  'chicago': 'US',
  'miami': 'US',
  'berlin': 'DE',
  'munich': 'DE',
  'rome': 'IT',
  'milan': 'IT',
  'madrid': 'ES',
  'barcelona': 'ES',
  'amsterdam': 'NL',
  'brussels': 'BE',
  'vienna': 'AT',
  'zurich': 'CH',
  'stockholm': 'SE',
  'oslo': 'NO',
  'copenhagen': 'DK',
  'dubai': 'AE',
  'singapore': 'SG',
  'hong kong': 'HK',
  'bangkok': 'TH',
  'sydney': 'AU',
  'melbourne': 'AU',
  'toronto': 'CA',
  'vancouver': 'CA',
  'montreal': 'CA',
  'mumbai': 'IN',
  'delhi': 'IN',
  'bangalore': 'IN',
  'shanghai': 'CN',
  'beijing': 'CN',
  'seoul': 'KR',
  'istanbul': 'TR',
  'moscow': 'RU',
  'cairo': 'EG',
  'casablanca': 'MA',
  'lagos': 'NG',
  'cape town': 'ZA',
  'johannesburg': 'ZA',
  'rio de janeiro': 'BR',
  'sao paulo': 'BR',
  'mexico city': 'MX',
  'buenos aires': 'AR',
};

function resolveCountryCode(cityName: string): string | null {
  if (!cityName) return null;

  const normalizedCity = cityName.toLowerCase().trim();
  return cityToCountryMapping[normalizedCity] || null;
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
    guestNationality = 'US'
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

  // Auto-resolve country code from city name if not provided
  if (!countryCode && cityName) {
    countryCode = resolveCountryCode(cityName);

    if (!countryCode) {
      throw createError({
        statusCode: 400,
        statusMessage: `Unable to resolve country for city "${cityName}". Please try a major city like London, Paris, Tokyo, New York, etc.`,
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
    guestNationality
  });

  // Use the new liteAPI rates endpoint
  const apiKey = config.liteApiKey;
  const apiUrl = config.liteApiBaseUrl + '/hotels/rates';

  // Validate API key
  if (!apiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'liteAPI key not configured',
    });
  }

  // Prepare the request body for the new API
  const requestBody = {
    occupancies: [
      {
        adults: adults
      }
    ],
    currency,
    guestNationality,
    checkin,
    checkout,
    countryCode,
    cityName
  };

  console.log('🚀 Making request to liteAPI rates endpoint');
  console.log('📋 Request body:', JSON.stringify(requestBody, null, 2));
  console.log('🔑 Using API key:', apiKey.substring(0, 20) + '...');

  try {
    // Get hotel rates from liteAPI with timeout configuration
    const ratesResponse = await $fetch(apiUrl, {
      method: 'POST',
      headers: {
        'X-API-Key': apiKey,
        'accept': 'application/json',
        'content-type': 'application/json',
      },
      body: requestBody,
      timeout: 30000, // 30 seconds timeout
      retry: 2, // Retry 2 times on failure
      retryDelay: 1000, // 1 second delay between retries
    }) as any;

    console.log('📦 liteAPI rates response received:', {
      hasData: !!ratesResponse,
      type: typeof ratesResponse,
      keys: ratesResponse ? Object.keys(ratesResponse) : 'none'
    });

    // Log the actual response structure for debugging
    if (ratesResponse) {
      console.log('📄 Response structure:', JSON.stringify(ratesResponse, null, 2));
    }

    // Handle different response formats from the rates API
    let hotels = [];

    if (ratesResponse && ratesResponse.data && Array.isArray(ratesResponse.data.hotels)) {
      hotels = ratesResponse.data.hotels;
    } else if (ratesResponse && Array.isArray(ratesResponse.hotels)) {
      hotels = ratesResponse.hotels;
    } else if (ratesResponse && Array.isArray(ratesResponse)) {
      hotels = ratesResponse;
    } else {
      console.log('❌ Unexpected response format from rates API');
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
        id: hotel.id || hotel.hotelId,
        name: hotel.name || hotel.hotelName,
        city: hotel.city,
        stars: hotel.stars || hotel.starRating
      });

      // Handle different response formats from rates API
      return {
        id: hotel.id || hotel.hotelId || `hotel_${index}`,
        name: hotel.name || hotel.hotelName || 'Unnamed Hotel',
        latitude: hotel.latitude || hotel.lat || 0,
        longitude: hotel.longitude || hotel.lng || 0,
        star_rating: hotel.stars || hotel.starRating || hotel.star_rating || 0,
        address: hotel.address || hotel.location?.address || '',
        city: hotel.city || cityName || '',
        country: hotel.country || countryCode || '',
        zip_code: hotel.zipCode || hotel.zip_code || hotel.zip || '',
        main_photo_url: hotel.main_photo_url || hotel.mainPhoto || hotel.image || '/images/hotels.png',
        phone: hotel.phone || hotel.telephone || '',
        fax: hotel.fax || '',
        email: hotel.email || '',
        web: hotel.website || hotel.web || '',
        // Add rate information if available
        rates: hotel.rates || [],
        minRate: hotel.minRate || null,
        currency: hotel.currency || currency,
      };
    });

    console.log('✅ Server: Transformation complete');
    console.log('📊 Server: Returning response:', {
      totalHotels: transformedHotels.length,
      firstHotel: transformedHotels[0]?.name || 'None'
    });

    return {
      data: transformedHotels,
      total: transformedHotels.length,
      searchParams: {
        cityName,
        countryCode,
        checkin,
        checkout,
        adults,
        currency,
        guestNationality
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
        statusMessage: `liteAPI error: ${error.message || 'Invalid search parameters'}. Check dates, city name, and other search criteria.`,
      });
    }

    if (error.status === 404 || error.statusCode === 404) {
      console.error('🔍 Not found - check endpoint URL');
      throw createError({
        statusCode: 404,
        statusMessage: 'liteAPI rates endpoint not found. Please check the API configuration.',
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