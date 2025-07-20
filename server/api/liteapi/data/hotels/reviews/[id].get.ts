// server/api/hotels/reviews/[id].get.ts

// Simple server-side cache for hotel reviews
const reviewsCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 15 * 60 * 1000; // 15 minutes

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const hotelId = getRouterParam(event, 'id');

  console.log('📨 Server: Received hotel reviews request for ID:', hotelId);
  
  if (!hotelId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Hotel ID is required',
    });
  }

  // Check cache first
  const cached = reviewsCache.get(hotelId);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    console.log('⚡ Server: Using cached hotel reviews for ID:', hotelId);
    return cached.data;
  }

  // Validate API key
  if (!config.liteApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'liteAPI key not configured',
    });
  }

  console.log('🔍 Server: Fetching hotel reviews for ID:', hotelId);
  console.log('🔑 Server: Using API key:', config.liteApiKey.substring(0, 20) + '...');
  console.log('🌐 Server: API URL:', `${config.liteApiBaseUrl}/data/reviews`);
  console.log('⏱️ Server: Request timeout set to 30 seconds');

  try {
    // Make request to liteAPI reviews endpoint
    const response = await $fetch<{ data: any }>(`${config.liteApiBaseUrl}/data/reviews`, {
      method: 'GET',
      headers: {
        'X-API-Key': config.liteApiKey,
        'accept': 'application/json',
      },
      query: {
        hotelId: hotelId,
      },
      timeout: 30000, // 30 seconds timeout
      retry: 2,
      retryDelay: 2000,
    });

    console.log('📦 Server: liteAPI reviews response received:', {
      hasData: !!response,
      hasDataField: !!response?.data,
      dataType: typeof response?.data,
      reviewsCount: Array.isArray(response?.data) ? response.data.length : 'unknown'
    });

    // Ensure the response has the expected structure
    if (!response || response.data === undefined) {
      console.error('❌ Server: Invalid response structure from liteAPI reviews');
      throw createError({
        statusCode: 500,
        statusMessage: 'Invalid response structure from liteAPI reviews',
      });
    }

    console.log('✅ Server: Hotel reviews successfully fetched');
    
    // Cache the successful response
    reviewsCache.set(hotelId, {
      data: response,
      timestamp: Date.now()
    });
    
    return response;

  } catch (error: any) {
    console.error('💥 Server: liteAPI reviews error:', {
      message: error.message,
      status: error.status,
      statusCode: error.statusCode,
      statusText: error.statusText,
      data: error.data,
      cause: error.cause,
      hotelId: hotelId
    });

    // Handle timeout errors specifically
    if (error.name === 'TimeoutError' || error.message?.includes('timeout') || error.code === 'TIMEOUT') {
      console.error('⏱️ Server: Request timeout - liteAPI reviews took too long to respond');
      throw createError({
        statusCode: 504,
        statusMessage: 'Hotel reviews are taking longer than expected to load. Please try again.',
      });
    }

    // Handle authentication errors
    if (error.status === 401 || error.statusCode === 401) {
      console.error('🔑 Server: Authentication failed - check API key');
      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid API key. Please check your liteAPI key configuration.',
      });
    }

    // Handle bad requests
    if (error.status === 400 || error.statusCode === 400) {
      console.error('❌ Server: Bad request - invalid hotel ID or parameters');
      throw createError({
        statusCode: 400,
        statusMessage: `Invalid hotel ID: ${hotelId}. Please check the hotel ID and try again.`,
      });
    }

    // Handle not found errors
    if (error.status === 404 || error.statusCode === 404) {
      console.error('🔍 Server: Hotel reviews not found');
      throw createError({
        statusCode: 404,
        statusMessage: `Reviews for hotel with ID ${hotelId} not found.`,
      });
    }

    // Handle network errors
    if (error.code === 'ECONNRESET' || error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      console.error('🌐 Server: Network error - connection issues with liteAPI');
      throw createError({
        statusCode: 503,
        statusMessage: 'Unable to connect to the review service. Please check your internet connection and try again.',
      });
    }

    // Generic error fallback
    console.error('🚨 Server: Unexpected error occurred');
    throw createError({
      statusCode: error.status || error.statusCode || 500,
      statusMessage: error.message || 'Failed to fetch hotel reviews',
    });
  }
});