// server/api/hotels/cities/[countryCode].get.ts
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();
  const countryCode = getRouterParam(event, 'countryCode');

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

  try {
    // Make request to liteAPI
    const response = await $fetch(`${config.liteApiBaseUrl}/data/cities?countryCode=${countryCode}`, {
      method: 'GET',
      headers: {
        'X-API-Key': config.liteApiKey,
        'Content-Type': 'application/json',
      },
    });

    return response;
  } catch (error: any) {
    console.error('liteAPI cities error:', error);
    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.message || 'Failed to fetch cities',
    });
  }
}); 