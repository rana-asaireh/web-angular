export interface ApplicantAction {
	key: string;
	icon: string;
	title: string;
	type?: string;
	message?: string;
	actionName?: string;
	isAllowed: boolean;
	action?: () => void;
	modal?: any;
	size?: string;
}
