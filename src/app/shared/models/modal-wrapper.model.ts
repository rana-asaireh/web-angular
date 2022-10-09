export interface ModalWrapper {
	title?: string;
	submitLabel?: string;
	isSubmitButtonDisabled?: boolean;
	isSubmitButtonShown?: boolean;
	size?: string;
	type?: modalType;
}

export type modalType = 'danger' | 'submit' | 'alert' | 'info';
