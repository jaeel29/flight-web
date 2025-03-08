export interface AirportBranch {
	name: string;
	code: string;
	country: string;
}

export interface AirportsSearch {
	name: string;
	code: string;
	country: string;
	branches: AirportBranch[];
}

export interface ChildrenAge {
	age: number;
}

export interface PassengersType {
	adults: number;
	infantsOnLap: number;
	students: number;
	children: ChildrenAge[];
}
