import { PaginatedResponse } from './paginated.model';

export interface LocationModel {
	name: string;
	address: string;
	show_on_map: boolean;
}

export interface LocationGetModel {
	deleted: boolean;
	_id: string;
	name: string;
	address: string;
	show_on_map: boolean;
	createdAt: Date;
	updatedAt: Date;
	__v: number;
}

export interface LocationList extends PaginatedResponse {
	docs: LocationGetModel[];
}
