// server/api/liteapi/data/hotels/hotels-list.post.ts

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const body = await readBody(event);

  console.log('📨 Server: Received search request:', JSON.stringify(body, null, 2));

  // Extract search parameters
  const {
    cityName,
    countryCode,
    latitude,
    longitude,
    placeId,
    iataCode,
    lastUpdatedAt,
    checkin,
    checkout,
    adults = 2,
    currency = 'USD',
    guestNationality = 'US',
    limit,
    offset
  } = body;

  // Build query parameters for LiteAPI
  const queryParams: Record<string, any> = {};

  // Determine search method and validate
  if (countryCode) {
    queryParams.countryCode = countryCode;
    if (cityName) {
      queryParams.cityName = cityName;
    }
  } else if (latitude && longitude) {
    queryParams.latitude = latitude;
    queryParams.longitude = longitude;
  } else if (placeId) {
    queryParams.placeId = placeId;
  } else if (iataCode) {
    queryParams.iataCode = iataCode;
  } else if (cityName) {
    // Fallback to cityName search (may require countryCode resolution)
    queryParams.cityName = cityName;
    if (!countryCode) {
      throw createError({
        statusCode: 400,
        statusMessage: 'countryCode is required when searching by cityName. Use the places endpoint to resolve city to country code first.',
      });
    }
  } else {
    throw createError({
      statusCode: 400,
      statusMessage: 'At least one search parameter is required: countryCode, latitude/longitude, placeId, iataCode, or cityName with countryCode',
    });
  }

  // Add optional parameters
  if (lastUpdatedAt) {
    queryParams.lastUpdatedAt = lastUpdatedAt;
  }
  if (limit) {
    queryParams.limit = limit;
  }
  if (offset) {
    queryParams.offset = offset;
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

  console.log('🔍 Search parameters:', queryParams);
  console.log('🚀 Getting hotels from liteAPI hotels endpoint');
  console.log('🌐 Hotels URL:', hotelsUrl);
  console.log('🔑 Using API key:', apiKey.substring(0, 20) + '...');

  try {
    // Get hotels from liteAPI hotels endpoint
    const hotelsResponse = await $fetch(hotelsUrl, {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
        'accept': 'application/json',
      },
      query: queryParams,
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
      console.log('📄 Response structure sample:', JSON.stringify({
        ...hotelsResponse,
        data: hotelsResponse.data ? `Array[${hotelsResponse.data.length}]` : hotelsResponse.data
      }, null, 2));
    }

    // Handle different response formats from the hotels API
    let hotels = [];
    let hotelIds = [];
    let total = 0;

    if (hotelsResponse && hotelsResponse.data && Array.isArray(hotelsResponse.data)) {
      hotels = hotelsResponse.data;
      hotelIds = hotelsResponse.hotelIds || hotels.map((hotel: any) => hotel.id);
      total = hotelsResponse.total || hotels.length;
    } else if (hotelsResponse && Array.isArray(hotelsResponse.hotels)) {
      hotels = hotelsResponse.hotels;
      hotelIds = hotels.map((hotel: any) => hotel.id);
      total = hotels.length;
    } else if (hotelsResponse && Array.isArray(hotelsResponse)) {
      hotels = hotelsResponse;
      hotelIds = hotels.map((hotel: any) => hotel.id);
      total = hotels.length;
    } else {
      console.log('❌ Unexpected response format from hotels API');
      return {
        data: [],
        hotelIds: [],
        total: 0,
      };
    }

    console.log('🏨 Found hotels:', hotels.length);

    if (hotels.length === 0) {
      console.log('❌ No hotels found in response');
      return {
        data: [],
        hotelIds: [],
        total: 0,
      };
    }

    // Return the LiteAPI response format
    console.log('✅ Server: Returning liteAPI response format');
    console.log('📊 Server: Returning response:', {
      totalHotels: hotels.length,
      hotelIdsCount: hotelIds.length,
      total: total,
      firstHotel: hotels[0]?.name || 'None'
    });

    return {
      data: hotels,
      hotelIds: hotelIds,
      total: total
    };

  } catch (error: any) {
    console.error('💥 liteAPI hotels error details:', {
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
        statusMessage: 'The hotel search is taking longer than expected. Please try again with different search criteria.',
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
        statusMessage: `liteAPI error: ${error.message || 'Invalid search parameters'}. Check your search criteria.`,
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
      statusMessage: error.message || 'Failed to search hotels',
    });
  }
});