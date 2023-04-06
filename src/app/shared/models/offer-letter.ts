import { SalaryRangeUnit } from './salary-scale.model';

export interface OfferLetterVariables {
	_id: string;
	name: string;
	description: string;
}

export interface OfferLetter {
	deleted: boolean;
	_id: string;
	name: string;
	content?: string;
	is_document?: boolean;
	document?: string;
	created_at?: string;
	salary_scale_units?: SalaryRangeUnit[];
}
export interface OfferLetters {
	_id: string;
	name: string;
	docs: OfferLetter[];
	totalDocs: number;
	limit: number;
}

export type OfferLettersType = 'OFFER_LETTER' | 'ROUTING_DOCS';
