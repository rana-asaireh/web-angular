import { buttonType } from '@shared/models/button.model';

export interface TableAction {
	icon: string;
	label?: string;
	buttonType: buttonType;
	actionId: string;
	canShow?: (row: any) => boolean;
}

export interface TableColumnDefinition<T = any> {
	header: string;
	key: string | ((row: T) => string);
	tooltip?: (row: T) => string;
	dateFormat?: string;
	placeholder?: string;
	width?: string;
}
