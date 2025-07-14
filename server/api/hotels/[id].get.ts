// server/api/hotels/[id].get.ts
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const hotelId = getRouterParam(event, 'id');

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

    try {
    // Make request to liteAPI hotel details endpoint
    const response = await $fetch<{ data: any }>(`${config.liteApiBaseUrl}/data/hotel`, {
      method: 'GET',
      headers: {
        'X-API-Key': config.liteApiKey,
        'accept': 'application/json',
      },
      query: {
        hotelId: hotelId,
        timeout: 4
      }
    });

    console.log('liteAPI hotel details response:', response);

    // Ensure the response has the expected structure
    if (!response || !response.data) {
      throw createError({
        statusCode: 500,
        statusMessage: 'Invalid response structure from liteAPI',
      });
    }

    return response;
  } catch (error: any) {
    console.error('liteAPI hotel details error:', error);
    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.message || 'Failed to fetch hotel details',
    });
  }
});