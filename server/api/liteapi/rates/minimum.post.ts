import type { MinimumRateHotelsResponse } from '~/types/liteAPI/search/minimum-hotels-rates';

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const body = await readBody(event);

  console.log('📨 Server: Received minimum rates request:', JSON.stringify(body, null, 2));

  // Validate API key
  if (!config.liteApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'liteAPI key not configured',
    });
  }

  // Validate required fields
  if (!body.checkin || !body.checkout) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Check-in date and check-out date are required'
    });
  }

  if (!body.countryCode) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Country code is required'
    });
  }

  console.log('🔍 Server: Fetching minimum hotel rates');
  console.log('🔑 Server: Using API key:', config.liteApiKey.substring(0, 20) + '...');
  console.log('🌐 Server: API URL:', `${config.liteApiBaseUrl}/hotels/rates/minimum`);

  try {
    const response = await $fetch<MinimumRateHotelsResponse>(`${config.liteApiBaseUrl}/hotels/rates/minimum`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-API-Key': config.liteApiKey
      },
      body: {
        currency: body.currency || 'USD',
        guestNationality: body.guestNationality || 'US',
        checkin: body.checkin,
        checkout: body.checkout,
        countryCode: body.countryCode,
        occupancies: body.occupancies || [{ adults: 2 }]
      },
      timeout: 30000,
      retry: 2,
      retryDelay: 1000,
    });

    console.log('📦 Server: liteAPI minimum rates response received:', {
      hasData: !!response,
      hotelsCount: response?.data?.length || 0,
      sandbox: response?.sandbox
    });

    return response;

  } catch (error: any) {
    console.error('💥 Server: liteAPI minimum rates error:', {
      message: error.message,
      status: error.status,
      statusCode: error.statusCode
    });

    // Handle timeout errors
    if (error.name === 'TimeoutError' || error.message?.includes('timeout') || error.code === 'TIMEOUT') {
      throw createError({
        statusCode: 504,
        statusMessage: 'Minimum rates are taking longer than expected to load. Please try again.',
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
        statusMessage: 'Invalid search parameters. Please check your dates and location.',
      });
    }

    // Generic error fallback
    throw createError({
      statusCode: error.status || error.statusCode || 500,
      statusMessage: error.message || 'Failed to fetch minimum rates',
    });
  }
});