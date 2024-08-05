import { OfferLettersType } from '@shared/models/offer-letter';

export const OFFER_LETTER_TYPES: { [key in OfferLettersType]: OfferLettersType } = {
	OFFER_LETTER: 'OFFER_LETTER',
	ROUTING_DOCS: 'ROUTING_DOCS',
};
