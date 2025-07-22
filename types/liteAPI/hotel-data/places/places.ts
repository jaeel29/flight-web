export interface PlacesRequest {
  textQuery: string;
  type?: string;
  language?: string;
  clientIP?: string;
}

export interface PlacesResponse {
  data: Array<{
    placeId: string;
    displayName: string;
    formattedAddress: string;
    types: string[];
  }>;
}