import { buttonType } from './button.model';

export interface SheetModalActionItem {
	icon: string;
	label: string;
	key: string;
	color?: string;
	isAllowed?: boolean;
	buttonType?: buttonType;
}
export type SheetModalActionsList = SheetModalActionItem[];
