import type { CurrenciesResponse } from '~/types/liteAPI/hotel-data/currencies';

export default defineEventHandler(async () => {
  const config = useRuntimeConfig();

  console.log('📨 Server: Received currencies request');

  // Validate API key
  if (!config.liteApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'liteAPI key not configured',
    });
  }

  console.log('🔍 Server: Fetching currencies from liteAPI');
  console.log('🔑 Server: Using API key:', config.liteApiKey.substring(0, 20) + '...');
  console.log('🌐 Server: API URL:', `${config.liteApiBaseUrl}/data/currencies`);

  try {
    const response = await $fetch<CurrenciesResponse>(`${config.liteApiBaseUrl}/data/currencies`, {
      method: 'GET',
      headers: {
        'X-API-Key': config.liteApiKey,
        'accept': 'application/json',
      },
      timeout: 30000,
      retry: 2,
      retryDelay: 1000,
    });

    console.log('📦 Server: liteAPI currencies response received:', {
      hasData: !!response,
      currenciesCount: response?.data?.length || 0
    });

    return response;

  } catch (error: any) {
    console.error('💥 Server: liteAPI currencies error:', {
      message: error.message,
      status: error.status,
      statusCode: error.statusCode
    });

    // Handle timeout errors
    if (error.name === 'TimeoutError' || error.message?.includes('timeout') || error.code === 'TIMEOUT') {
      throw createError({
        statusCode: 504,
        statusMessage: 'Currencies data is taking longer than expected to load. Please try again.',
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
      statusMessage: error.message || 'Failed to fetch currencies',
    });
  }
});