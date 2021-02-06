import { InputBase } from '../../input-base';

export class Dropdown<T = {}> extends InputBase<T> {
	controlType = 'dropdown';
}
