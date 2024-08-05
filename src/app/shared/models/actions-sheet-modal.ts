import { buttonType } from './button.model';

export interface SheetModalActionItem {
	icon: string;
	label: string;
	key: string;
	color?: string;
	isAllowed?: boolean;
	buttonType?: buttonType;
	rotateIcon?: boolean;
}
export type SheetModalActionsList = SheetModalActionItem[];
