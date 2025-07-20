import type { FacilitiesResponse } from '~/types/liteAPI/hotel-data/facilities';
import { ref, readonly } from 'vue';

export const useFacilities = () => {
  const facilities = ref<FacilitiesResponse | null>(null);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  const fetchFacilities = async (): Promise<FacilitiesResponse | null> => {
    if (isLoading.value) return facilities.value;

    isLoading.value = true;
    error.value = null;

    try {
      console.log('🔍 Fetching facilities from liteAPI');
      
      const response = await $fetch<FacilitiesResponse>('/api/liteapi/data/facilities');
      
      console.log('✅ Facilities fetched successfully:', {
        facilitiesCount: response.data?.length || 0
      });

      facilities.value = response;
      return response;

    } catch (err: any) {
      console.error('❌ Error fetching facilities:', err);
      error.value = err.message || 'Failed to fetch facilities';
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const getFacilityById = (facilityId: number) => {
    if (!facilities.value?.data) return null;
    return facilities.value.data.find(facility => facility.facility_id === facilityId) || null;
  };

  const getFacilitiesByIds = (facilityIds: number[]) => {
    if (!facilities.value?.data) return [];
    return facilities.value.data.filter(facility => facilityIds.includes(facility.facility_id));
  };

  const getFacilityTranslation = (facilityId: number, language: string = 'en') => {
    const facility = getFacilityById(facilityId);
    if (!facility) return null;

    const translation = facility.translation?.find(t => t.lang === language);
    return translation?.facility || facility.facility;
  };

  const searchFacilities = (searchTerm: string) => {
    if (!facilities.value?.data) return [];
    
    const searchLower = searchTerm.toLowerCase();
    return facilities.value.data.filter(facility => 
      facility.facility.toLowerCase().includes(searchLower) ||
      facility.translation?.some(t => t.facility.toLowerCase().includes(searchLower))
    );
  };

  const getSortedFacilities = () => {
    if (!facilities.value?.data) return [];
    return [...facilities.value.data].sort((a, b) => a.sort - b.sort);
  };

  return {
    facilities: readonly(facilities),
    isLoading: readonly(isLoading),
    error: readonly(error),
    fetchFacilities,
    getFacilityById,
    getFacilitiesByIds,
    getFacilityTranslation,
    searchFacilities,
    getSortedFacilities
  };
};