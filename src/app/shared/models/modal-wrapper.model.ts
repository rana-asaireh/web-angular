export interface ModalWrapper {
	title?: string;
	submitLabel?: string;
	closeLabel?: string;
	isSubmitButtonDisabled?: boolean;
	isSubmitButtonShown?: boolean;
	isCloseButtonShown?: boolean;
	size?: string;
	type?: modalType;
	isWithBorder?: boolean;
	isWithoutPadding?: boolean;
}

export type modalType = 'danger' | 'submit' | 'info';
