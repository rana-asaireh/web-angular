import { Item } from './dropdown-values.model';

export interface Hospital extends Item {
	email: string;
	address: string;
	show_on_map: boolean;
}
