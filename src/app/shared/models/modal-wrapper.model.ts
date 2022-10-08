export interface ModalWrapper {
	title?: string;
	submitLabel?: string;
	submitDisabled: boolean;
	size?: string;
	type?: modalType;
}

export type modalType = 'danger' | 'submit' | 'alert' | 'info';
