import type { CitiesResponse } from '~/types/liteAPI/hotel-data/cities';

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const countryCode = getRouterParam(event, 'countryCode');

  console.log('📨 Server: Received cities request for country:', countryCode);

  if (!countryCode) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Country code is required',
    });
  }

  // Validate API key
  if (!config.liteApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'liteAPI key not configured',
    });
  }

  console.log('🔍 Server: Fetching cities for country:', countryCode);
  console.log('🔑 Server: Using API key:', config.liteApiKey.substring(0, 20) + '...');
  console.log('🌐 Server: API URL:', `${config.liteApiBaseUrl}/data/cities`);

  try {
    const response = await $fetch<CitiesResponse>(`${config.liteApiBaseUrl}/data/cities`, {
      method: 'GET',
      headers: {
        'X-API-Key': config.liteApiKey,
        'accept': 'application/json',
      },
      query: {
        countryCode: countryCode
      },
      timeout: 30000,
      retry: 2,
      retryDelay: 1000,
    });

    console.log('📦 Server: liteAPI cities response received:', {
      hasData: !!response,
      citiesCount: response?.data?.length || 0
    });

    return response;

  } catch (error: any) {
    console.error('💥 Server: liteAPI cities error:', {
      message: error.message,
      status: error.status,
      statusCode: error.statusCode,
      countryCode: countryCode
    });

    // Handle timeout errors
    if (error.name === 'TimeoutError' || error.message?.includes('timeout') || error.code === 'TIMEOUT') {
      throw createError({
        statusCode: 504,
        statusMessage: 'Cities data is taking longer than expected to load. Please try again.',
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
        statusMessage: `Invalid country code: ${countryCode}. Please check the country code and try again.`,
      });
    }

    // Generic error fallback
    throw createError({
      statusCode: error.status || error.statusCode || 500,
      statusMessage: error.message || 'Failed to fetch cities',
    });
  }
});