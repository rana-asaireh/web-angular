import { Translation } from './translations.model';

export interface Timezone {
	_id: string;
	name: string;
	translations: Translation;
	__v: number;
}
