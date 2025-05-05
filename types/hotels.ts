export interface Hotel {
	id: number;
	image: string;
	name: string;
	location: string;
	reviewScore: number;
	reviewCount: number;
	price: number;
	currency: string;
	tags?: string[];
}
