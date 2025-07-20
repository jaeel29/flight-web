export interface CurrenciesResponse {
  data: Array<{
    code: string;
    currency: string;
    countries: string[];
  }>;
}