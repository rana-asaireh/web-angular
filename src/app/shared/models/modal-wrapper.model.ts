import { buttonSize } from './button.model';

export interface ModalWrapper {
	title?: string;
	submitLabel?: string;
	closeLabel?: string;
	isSubmitButtonDisabled?: boolean;
	isSubmitButtonShown?: boolean;
	isCloseButtonShown?: boolean;
	size?: string;
	type?: ModalType;
	isHeaderWithBorder?: boolean;
	submitButtonSize?: buttonSize;
	withPadding?: boolean;
	withDismissOnClose?: boolean;
}

export type ModalType = 'danger' | 'submit' | 'info';
