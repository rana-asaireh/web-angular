import { breakPoints } from '@shared/constants/general';
import { fileUpload } from '@shared/models/file-upload.model';
import {
	datePickerSize,
	dateType,
	direction,
	inputGroupSize,
	ngSelectInputSize,
	selectInputSize,
	textInputSize,
} from '@shared/models/ui.model';
import { SchemaConfig } from '@shared/models/dynamic-input.model';
export interface FormInputConfig<T> {
	value?: T;
	key: string;
	label: string;
	subLabel?: string;
	searchable?: boolean;
	validation?: Record<string, any>;
	placeholder?: string;
	controlType?: string;
	type?: string;
	options?: { id: number; key: string; value: string; [key: string]: any }[];
	config?: Record<string, any>;
	withDelete?: boolean;
	custom_hint?: string;
	custom_hint_variable?: any;
	textInputSize?: textInputSize;
	selectInputSize?: selectInputSize;
	ngSelectInputSize?: ngSelectInputSize;
	inputGroupSize?: inputGroupSize;
	datePickerSize?: datePickerSize;
	isDisabled?: boolean;
	direction?: direction;
	fileUploadType?: fileUpload;
	isSwitch?: boolean;
	dateType?: dateType;
	filterStyle?: boolean;
	custom_error_msg?: string[];
	custom_error_variable?: number | string;
	isStandalone?: boolean;
	isFilterField?: boolean;
	isCropEnabled?: boolean;
	dropdownTextTurncate?: boolean;
	horizontalOn?: breakPoints;
	isWithTextTruncate?: boolean;
	clearable?: boolean;
	schemaConfig?: SchemaConfig;
	acceptHtmlTags?: boolean;
}

export class InputBase<T = {}> {
	value: FormInputConfig<T>['value'];
	key: FormInputConfig<T>['key'];
	label: FormInputConfig<T>['label'];
	subLabel?: FormInputConfig<T>['subLabel'];
	searchable?: FormInputConfig<T>['searchable'];
	validation: FormInputConfig<T>['validation'];
	placeholder: FormInputConfig<T>['placeholder'];
	controlType: FormInputConfig<T>['controlType'];
	type: FormInputConfig<T>['type'];
	options: FormInputConfig<T>['options'];
	config: FormInputConfig<T>['config'];
	schemaConfig?: FormInputConfig<T>['schemaConfig'];
	keyReference?: number;

	constructor(options: FormInputConfig<T> = { key: '', label: '' }) {
		this.value = options.value;
		this.key = options.key || '';
		this.label = options.label || '';
		this.subLabel = options.subLabel || '';
		this.searchable = options.searchable || false;
		this.validation = options.validation;
		this.placeholder = options.placeholder || '';
		this.controlType = options.controlType || '';
		this.type = options.type || '';
		this.options = options.options || [];
		this.config = options.config;
		this.schemaConfig = options.schemaConfig;
	}
}

export interface Option {
	id: number;
	key: string;
	value: string;
	[key: string]: any;
}
