import type { HotelRatesRequest, HotelRatesResponse } from '~/types/hotels';

export default defineEventHandler(async (event) => {
  try {
    const config = useRuntimeConfig();
    const body = await readBody(event) as HotelRatesRequest;

    console.log('🔍 Server: Hotel rates request received:', JSON.stringify(body, null, 2));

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

    if (!body.occupancies || !Array.isArray(body.occupancies) || body.occupancies.length === 0) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Occupancies array is required and must not be empty'
      });
    }

    // Validate that each occupancy has adults
    for (const occupancy of body.occupancies) {
      if (!occupancy.adults || occupancy.adults < 1) {
        throw createError({
          statusCode: 400,
          statusMessage: 'Each occupancy must have at least one adult'
        });
      }
    }

    // Prepare the request payload for LiteAPI based on the curl example
    const payload = {
      currency: body.currency || 'USD',
      guestNationality: body.guestNationality || 'US',
      checkin: body.checkin,
      checkout: body.checkout,
      countryCode: body.countryCode,
      occupancies: body.occupancies
    };

    console.log('📤 Server: Sending request to LiteAPI rates endpoint:', JSON.stringify(payload, null, 2));
    console.log('🔑 Server: Using API key:', config.liteApiKey.substring(0, 20) + '...');

    // Call LiteAPI rates endpoint
    const response = await $fetch<HotelRatesResponse>(`${config.liteApiBaseUrl}/hotels/rates`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-API-Key': config.liteApiKey
      },
      body: payload,
      timeout: 30000, // 30 seconds timeout
      retry: 2, // Retry 2 times on failure
      retryDelay: 1000, // 1 second delay between retries
    });

    console.log('📦 Server: LiteAPI rates response received:', response);
    console.log('🏨 Server: Hotel rates count:', response.data?.length || 0);
    console.log('🔑 Server: SessionId from response:', response.sessionId);

    // Ensure sessionId is properly propagated to each hotel data
    if (response.sessionId && response.data) {
      response.data.forEach(hotelData => {
        hotelData.sessionId = response.sessionId;
      });
    }

    return response;

  } catch (error: any) {
    console.error('❌ Server: Error in hotel rates endpoint:', error);

    // Handle different types of errors
    if (error.statusCode) {
      throw createError({
        statusCode: error.statusCode,
        statusMessage: error.statusMessage || 'Failed to fetch hotel rates'
      });
    }

    // Handle fetch errors (network issues, API errors, etc.)
    if (error.data) {
      console.error('📋 Server: LiteAPI error response:', error.data);
      throw createError({
        statusCode: error.status || 500,
        statusMessage: error.data.message || 'External API error'
      });
    }

    // Generic error handling
    throw createError({
      statusCode: 500,
      statusMessage: 'Internal server error while fetching hotel rates'
    });
  }
});