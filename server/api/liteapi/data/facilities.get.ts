import type { FacilitiesResponse } from '~/types/liteAPI/hotel-data/facilities';

export default defineEventHandler(async () => {
  const config = useRuntimeConfig();

  console.log('📨 Server: Received facilities request');

  // Validate API key
  if (!config.liteApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'liteAPI key not configured',
    });
  }

  console.log('🔍 Server: Fetching facilities from liteAPI');
  console.log('🔑 Server: Using API key:', config.liteApiKey.substring(0, 20) + '...');
  console.log('🌐 Server: API URL:', `${config.liteApiBaseUrl}/data/facilities`);

  try {
    const response = await $fetch<FacilitiesResponse>(`${config.liteApiBaseUrl}/data/facilities`, {
      method: 'GET',
      headers: {
        'X-API-Key': config.liteApiKey,
        'accept': 'application/json',
      },
      timeout: 30000,
      retry: 2,
      retryDelay: 1000,
    });

    console.log('📦 Server: liteAPI facilities response received:', {
      hasData: !!response,
      facilitiesCount: response?.data?.length || 0
    });

    return response;

  } catch (error: any) {
    console.error('💥 Server: liteAPI facilities error:', {
      message: error.message,
      status: error.status,
      statusCode: error.statusCode
    });

    // Handle timeout errors
    if (error.name === 'TimeoutError' || error.message?.includes('timeout') || error.code === 'TIMEOUT') {
      throw createError({
        statusCode: 504,
        statusMessage: 'Facilities data is taking longer than expected to load. Please try again.',
      });
    }

    // Handle authentication errors
    if (error.status === 401 || error.statusCode === 401) {
      throw createError({
        statusCode: 401,
        statusMessage: 'Invalid API key. Please check your liteAPI key configuration.',
      });
    }

    // Generic error fallback
    throw createError({
      statusCode: error.status || error.statusCode || 500,
      statusMessage: error.message || 'Failed to fetch facilities',
    });
  }
});