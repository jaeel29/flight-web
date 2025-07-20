export interface PlacesHotelsResponse {
  data: Array<{
    placeId: string;
    displayName: string;
    formattedAddress: string;
    types: string[];
    language: string;
  }>;
}