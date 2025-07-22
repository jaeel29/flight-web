export interface FacilitiesResponse {
  data: Array<{
    facility: string;
    facility_id: number;
    sort: number;
    translation: Array<{
      lang: string;
      facility: string;
    }>;
  }>;
}