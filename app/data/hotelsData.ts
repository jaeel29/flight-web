export type Hotel = {
	id: number;
	name: string;
	image: string;
	location: string;
	rating: number;
	reviewScore: number;
	reviewCount: number;
	price: number;
};

export const hotels: Hotel[] = [
	{
		id: 1,
		name: 'Four Seasons Resort Dubai at Jumeirah Beach',
		image: '/images/hotels/four-seasons.jpg',
		location: 'Dubai, Jumeirah Road',
		rating: 5,
		reviewScore: 9.2,
		reviewCount: 810,
		price: 9257,
	},
	{
		id: 2,
		name: 'Burj Al Arab Jumeirah',
		image: '/images/hotels/burj-al-arab.jpg',
		location: 'Dubai, Jumeirah Street',
		rating: 4,
		reviewScore: 9.5,
		reviewCount: 1024,
		price: 14999,
	},
	{
		id: 3,
		name: 'Atlantis The Palm',
		image: '/images/hotels/atlantis.jpg',
		location: 'Palm Jumeirah, Dubai',
		rating: 5,
		reviewScore: 8.9,
		reviewCount: 1340,
		price: 8450,
	},
	{
		id: 4,
		name: 'Rixos Premium Dubai',
		image: '/images/hotels/rixos.jpg',
		location: 'JBR, Dubai',
		rating: 3,
		reviewScore: 8.7,
		reviewCount: 780,
		price: 6890,
	},
	{
		id: 5,
		name: 'JW Marriott Marquis Hotel Dubai',
		image: '/images/hotels/marriott.jpg',
		location: 'Business Bay, Dubai',
		rating: 5,
		reviewScore: 8.5,
		reviewCount: 650,
		price: 6100,
	},
	{
		id: 6,
		name: 'The Ritz-Carlton, Dubai',
		image: '/images/hotels/ritz.jpg',
		location: 'Jumeirah Beach Residence, Dubai',
		rating: 2,
		reviewScore: 9.0,
		reviewCount: 970,
		price: 7300,
	},
	{
		id: 7,
		name: 'Address Sky View',
		image: '/images/hotels/address.jpg',
		location: 'Downtown Dubai',
		rating: 5,
		reviewScore: 9.1,
		reviewCount: 1100,
		price: 7950,
	},
	{
		id: 8,
		name: 'Sofitel Dubai The Palm',
		image: '/images/hotels/sofitel.jpg',
		location: 'Palm Jumeirah, Dubai',
		rating: 5,
		reviewScore: 8.8,
		reviewCount: 860,
		price: 7200,
	},
];
