import { PaginatedResponse } from './paginated.model';

export interface Location {
	deleted: boolean;
	_id: string;
	name: string;
	address: string;
	longitude: number;
	latitude: number;
	createdAt: Date;
	updatedAt: Date;
	__v: number;
}

export interface LocationList extends PaginatedResponse {
	docs: Location[];
}
