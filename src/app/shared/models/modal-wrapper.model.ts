import { buttonSize } from './button.model';

export interface ModalWrapper {
	title?: string;
	submitLabel?: string;
	closeLabel?: string;
	isSubmitButtonDisabled?: boolean;
	isSubmitButtonShown?: boolean;
	isCloseButtonShown?: boolean;
	size?: string;
	type?: modalType;
	isHeaderWithBorder?: boolean;
	submitButtonSize?: buttonSize;
	withPadding?: boolean;
}

export type modalType = 'danger' | 'submit' | 'info';
