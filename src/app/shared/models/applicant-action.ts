import { DynamicInput } from './dynamic-input.model';

export interface ApplicantAction {
	key: string;
	icon: string;
	label?: string;
	type?: string;
	message?: string;
	actionName?: string;
	isAllowed: boolean;
	action?: () => void;
	modal?: any;
	size?: string;
	title?: string;
	inputs?: DynamicInput[];
	disabled?: boolean;
}
