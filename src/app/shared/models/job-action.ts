export interface JobAction {
	conformationLabel: string;
	icon: string;
	key: string;
	label: string;
	permission: string[];
	roles: string[];
}

export interface ModalButton {
	label: string;
	classes?: string;
	action: () => {};
}
