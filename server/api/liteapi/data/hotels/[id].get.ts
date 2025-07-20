// server/api/liteapi/data/hotels/[id].get.ts

// Simple server-side cache for hotel details
const hotelCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const hotelId = getRouterParam(event, 'id');

  console.log('📨 Server: Received hotel details request for ID:', hotelId);

  // Check cache first
  const cached = hotelCache.get(hotelId);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    console.log('⚡ Server: Using cached hotel details for ID:', hotelId);
    return cached.data;
  }

  if (!hotelId) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Hotel ID is required',
    });
  }

  // Validate API key
  if (!config.liteApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'liteAPI key not configured',
    });
  }

  console.log('🔍 Server: Fetching hotel details for ID:', hotelId);
  console.log('🔑 Server: Using API key:', config.liteApiKey.substring(0, 20) + '...');
  console.log('🌐 Server: API URL:', `${config.liteApiBaseUrl}/data/hotel`);
  console.log('⏱️ Server: Request timeout set to 30 seconds');

  try {
    // Make request to liteAPI hotel details endpoint with timeout configuration
    const response = await $fetch<{ data: any }>(`${config.liteApiBaseUrl}/data/hotel`, {
      method: 'GET',
      headers: {
        'X-API-Key': config.liteApiKey,
        'accept': 'application/json',
      },
      query: {
        hotelId: hotelId,
        timeout: 20  // Increased to 20 seconds for slower responses
      },
      timeout: 30000, // Increased to 30 seconds
      retry: 2, // Increased back to 2 retries
      retryDelay: 2000, // Increased to 2000ms for better spacing
    });

    console.log('📦 Server: liteAPI hotel details response received:', {
      hasData: !!response,
      hasDataField: !!response?.data,
      dataType: typeof response?.data,
      hotelId: response?.data?.id || 'unknown'
    });

    // Ensure the response has the expected structure
    if (!response || !response.data) {
      console.error('❌ Server: Invalid response structure from liteAPI');
      throw createError({
        statusCode: 500,
        statusMessage: 'Invalid response structure from liteAPI',
      });
    }

    console.log('✅ Server: Hotel details successfully fetched');

    // Cache the successful response
    hotelCache.set(hotelId, {
      data: response,
      timestamp: Date.now()
    });

    return response;

  } catch (error: any) {
    console.error('💥 Server: liteAPI hotel details error:', {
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
      console.error('⏱️ Server: Request timeout - liteAPI took too long to respond');
      console.error('⏱️ Server: Timeout details:', {
        timeout: '30 seconds',
        retries: 2,
        hotelId: hotelId
      });
      throw createError({
        statusCode: 504,
        statusMessage: 'Hotel details are taking longer than expected to load. Please try again.',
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
      console.error('🔍 Server: Hotel not found');
      throw createError({
        statusCode: 404,
        statusMessage: `Hotel with ID ${hotelId} not found. Please check the hotel ID and try again.`,
      });
    }

    // Handle network errors
    if (error.code === 'ECONNRESET' || error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      console.error('🌐 Server: Network error - connection issues with liteAPI');
      throw createError({
        statusCode: 503,
        statusMessage: 'Unable to connect to the hotel service. Please check your internet connection and try again.',
      });
    }

    // Generic error fallback
    console.error('🚨 Server: Unexpected error occurred');
    throw createError({
      statusCode: error.status || error.statusCode || 500,
      statusMessage: error.message || 'Failed to fetch hotel details',
    });
  }
});