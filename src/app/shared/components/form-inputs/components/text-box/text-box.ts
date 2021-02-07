import { InputBase } from '../../input-base';

export class TextBox<T = string> extends InputBase<T> {
	controlType = 'textbox';
}
