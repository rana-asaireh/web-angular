import { Translation } from './translations.model';

export interface WeightedFormItemPayload {
	_id: string;
	value: number;
}

export interface WeightedFormField {
	weight: number;
	translations: Translation;
	fieldLabel?: string;
	name?: string;
	value?: number;
	_id?: string;
}
