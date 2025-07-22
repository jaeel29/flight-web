export interface IataCodesResponse {
  data: Array<{
    code: string;
    name: string;
    latitude: number;
    longitude: number;
    countryCode: string;
  }>;
}