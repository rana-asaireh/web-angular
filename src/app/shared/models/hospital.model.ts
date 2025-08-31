import { Item } from './dropdown-values.model';

export interface Hospital extends Item {
	email: string;
	address: string;
	coordinator_name?: string;
	coordinator_phone_number?: string;
	show_on_map: boolean;
	cc_stakeholders: string[];
}
