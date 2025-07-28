import { useAsyncData } from 'nuxt/app';
import { computed, readonly, ref, type Ref } from 'vue';

import type { PlacesResponse, PlacesRequest } from '~/types/liteAPI/hotel-data/places/places';

export const usePlaces = (
  textQuery?: Ref<string> | string,
  options?: Ref<Partial<Omit<PlacesRequest, 'textQuery'>>> | Partial<Omit<PlacesRequest, 'textQuery'>>,
  instanceId?: string
) => {
  // Convert params to reactive refs
  const resolvedTextQuery = computed(() => typeof textQuery === 'string' ? textQuery : textQuery?.value || '');
  const resolvedOptions = computed(() => typeof options === 'object' && 'value' in options ? options.value : options || {});

  // Create cache key based on params - include instanceId to prevent conflicts
  const cacheKey = computed(() => {
    const params = { textQuery: resolvedTextQuery.value, ...resolvedOptions.value };
    const instance = instanceId || 'default';
    return `places-${instance}-${JSON.stringify(params)}`;
  });

  // Use useAsyncData with caching and SSR support
  const { data: places, pending: isLoading, error, refresh } = useAsyncData<PlacesResponse>(
    cacheKey.value,
    async () => {
      if (!resolvedTextQuery.value?.trim()) {
        return { data: [] };
      }

      const queryParams: Record<string, string> = {
        textQuery: resolvedTextQuery.value.trim()
      };

      if (resolvedOptions.value.type) queryParams.type = resolvedOptions.value.type;
      if (resolvedOptions.value.language) queryParams.language = resolvedOptions.value.language;
      if (resolvedOptions.value.clientIP) queryParams.clientIP = resolvedOptions.value.clientIP;

      return $fetch<PlacesResponse>('/api/liteapi/data/places', {
        query: queryParams
      });
    },
    {
      default: () => ({ data: [] }),
      server: true,
      lazy: true,
      watch: [resolvedTextQuery, resolvedOptions]
    }
  );

  // Legacy method for backward compatibility and manual searches
  const searchPlaces = async (
    textQuery: string,
    options?: Partial<Omit<PlacesRequest, 'textQuery'>>
  ): Promise<PlacesResponse | null> => {
    if (!textQuery?.trim()) {
      throw new Error('Search query is required');
    }

    try {
      const queryParams: Record<string, string> = {
        textQuery: textQuery.trim()
      };

      if (options?.type) queryParams.type = options.type;
      if (options?.language) queryParams.language = options.language;
      if (options?.clientIP) queryParams.clientIP = options.clientIP;

      return await $fetch<PlacesResponse>('/api/liteapi/data/places', {
        query: queryParams
      });

    } catch (err: any) {
      console.error('❌ Error searching places:', err);
      throw err;
    }
  };

  // Helper functions using computed properties for reactivity
  const findPlaceByType = computed(() => (type: string): PlacesResponse['data'][0] | null => {
    if (!places.value?.data) return null;
    return places.value.data.find((place: PlacesResponse['data'][0]) => place.types.includes(type)) || null;
  });

  const findPlaceByName = computed(() => (name: string): PlacesResponse['data'][0] | null => {
    if (!places.value?.data) return null;
    const nameLower = name.toLowerCase();
    return places.value.data.find((place: PlacesResponse['data'][0]) =>
      place.displayName.toLowerCase().includes(nameLower)
    ) || null;
  });

  const getAllPlaces = computed(() => places.value?.data || []);

  const getPlacesByTypes = computed(() => (types: string[]): PlacesResponse['data'] => {
    if (!places.value?.data) return [];
    return places.value.data.filter((place: PlacesResponse['data'][0]) =>
      place.types.some((type: string) => types.includes(type))
    );
  });

  return {
    // Data and state (reactive)
    places: readonly(places),
    isLoading: readonly(isLoading),
    error: readonly(error),

    // Methods
    searchPlaces,
    refresh,

    // Helper computed properties (reactive)
    findPlaceByType,
    findPlaceByName,
    getAllPlaces,
    getPlacesByTypes
  };
};