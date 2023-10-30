export interface ModalWrapper {
	title?: string;
	submitLabel?: string;
	closeLabel?: string;
	isSubmitButtonDisabled?: boolean;
	isSubmitButtonShown?: boolean;
	isCloseButtonShown?: boolean;
	size?: string;
	type?: ModalType;
	isWithBorder?: boolean;
}

export type ModalType = 'danger' | 'submit' | 'info';
