import { buttonType } from '@shared/models/button.model';

export interface TableAction {
	icon: string;
	label?: string;
	buttonType: buttonType;
	actionId: string;
	canShow?: (row: any) => boolean;
}

export interface TableColumnDefinition {
	header: string;
	key: string;
	dateFormat?: string;
	placeholder?: string;
}
