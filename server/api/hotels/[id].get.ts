// server/api/hotels/[id].get.ts
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const hotelId = getRouterParam(event, 'id');

  console.log('📨 Server: Received hotel details request for ID:', hotelId);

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
        timeout: 10  // Increased from 4 to 10 seconds
      },
      timeout: 15000, // Reduced from 30 to 15 seconds
      retry: 1, // Reduced from 2 to 1 retry
      retryDelay: 500, // Reduced from 1000 to 500ms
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