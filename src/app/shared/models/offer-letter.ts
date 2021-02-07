export interface OfferLetterVariables {
	_id: string;
	name: string;
	description: string;
}

export interface OfferLetter {
	_id: string;
	name: string;
	content: string;
}
export interface OfferLetters {
	_id: string;
	name: string;
	docs: OfferLetter[];
	totalDocs: number;
	limit: number;
}
