import type { AirportsSearch } from '~/types/search';

export const airports: AirportsSearch[] = [
	{
		name: 'Los Angeles International Airport',
		code: 'LAX',
		country: 'United States',
		branches: [
			{ name: 'John F. Kennedy International Airport', code: 'JFK', country: 'United States' },
			{ name: 'San Francisco International Airport', code: 'SFO', country: 'United States' },
			{ name: 'Dallas/Fort Worth International Airport', code: 'DFW', country: 'United States' },
			{ name: "Chicago O'Hare International Airport", code: 'ORD', country: 'United States' },
		],
	},
	{
		name: 'London Heathrow Airport',
		code: 'LHR',
		country: 'United Kingdom',
		branches: [
			{ name: 'Gatwick Airport', code: 'LGW', country: 'United Kingdom' },
			{ name: 'Manchester Airport', code: 'MAN', country: 'United Kingdom' },
			{ name: 'Birmingham Airport', code: 'BHX', country: 'United Kingdom' },
		],
	},
	{
		name: 'Dubai International Airport',
		code: 'DXB',
		country: 'United Arab Emirates',
		branches: [
			{ name: 'Abu Dhabi International Airport', code: 'AUH', country: 'United Arab Emirates' },
			{ name: 'Sharjah International Airport', code: 'SHJ', country: 'United Arab Emirates' },
		],
	},
	{
		name: 'Tokyo Haneda Airport',
		code: 'HND',
		country: 'Japan',
		branches: [
			{ name: 'Narita International Airport', code: 'NRT', country: 'Japan' },
			{ name: 'Kansai International Airport', code: 'KIX', country: 'Japan' },
			{ name: 'Fukuoka Airport', code: 'FUK', country: 'Japan' },
			{ name: 'Chubu Centrair International Airport', code: 'NGO', country: 'Japan' },
			{ name: 'New Chitose Airport', code: 'CTS', country: 'Japan' },
			{ name: 'Itami Airport', code: 'ITM', country: 'Japan' },
		],
	},
	{
		name: 'Singapore Changi Airport',
		code: 'SIN',
		country: 'Singapore',
		branches: [],
	},
	{
		name: 'Paris Charles de Gaulle Airport',
		code: 'CDG',
		country: 'France',
		branches: [
			{ name: 'Orly Airport', code: 'ORY', country: 'France' },
			{ name: 'Lyon–Saint-Exupéry Airport', code: 'LYS', country: 'France' },
			{ name: "Nice Côte d'Azur Airport", code: 'NCE', country: 'France' },
		],
	},
	{
		name: 'Frankfurt Airport',
		code: 'FRA',
		country: 'Germany',
		branches: [
			{ name: 'Munich Airport', code: 'MUC', country: 'Germany' },
			{ name: 'Berlin Brandenburg Airport', code: 'BER', country: 'Germany' },
			{ name: 'Hamburg Airport', code: 'HAM', country: 'Germany' },
			{ name: 'Düsseldorf Airport', code: 'DUS', country: 'Germany' },
		],
	},
	{
		name: 'Hong Kong International Airport',
		code: 'HKG',
		country: 'Hong Kong',
		branches: [],
	},
	{
		name: 'Sydney Kingsford Smith Airport',
		code: 'SYD',
		country: 'Australia',
		branches: [
			{ name: 'Melbourne Airport', code: 'MEL', country: 'Australia' },
			{ name: 'Brisbane Airport', code: 'BNE', country: 'Australia' },
			{ name: 'Perth Airport', code: 'PER', country: 'Australia' },
			{ name: 'Adelaide Airport', code: 'ADL', country: 'Australia' },
			{ name: 'Gold Coast Airport', code: 'OOL', country: 'Australia' },
		],
	},
];
