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

export interface OfferLetterContent {
	routing_doc_content: string;
	offer_letter_content: string;
}

export type OfferLettersType = 'OFFER_LETTER' | 'ROUTING_DOCS';
