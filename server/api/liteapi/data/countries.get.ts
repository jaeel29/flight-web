// server/api/hotels/countries.get.ts
export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();

  // Validate API key
  if (!config.liteApiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'liteAPI key not configured',
    });
  }

  try {
    // Make request to liteAPI
    const response = await $fetch(`${config.liteApiBaseUrl}/data/countries`, {
      method: 'GET',
      headers: {
        'X-API-Key': config.liteApiKey,
        'Content-Type': 'application/json',
      },
    });

    return response;
  } catch (error: any) {
    console.error('liteAPI countries error:', error);
    throw createError({
      statusCode: error.statusCode || 500,
      statusMessage: error.message || 'Failed to fetch countries',
    });
  }
});