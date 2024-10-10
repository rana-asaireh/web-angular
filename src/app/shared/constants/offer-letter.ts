import { OfferLettersType } from '@shared/models/offer-letter';

export const OFFER_LETTER_TYPES: { [key in OfferLettersType]: OfferLettersType } = {
	OFFER_LETTER: 'OFFER_LETTER',
	ROUTING_DOCS: 'ROUTING_DOCS',
};

export const DOCUMENT_TYPE = {
	OFFER_LETTER: 'offer_letter',
	ROUTING_DOC: 'routing_doc',
	OTHER_ITEM: 'other_item',
};
