import { TestBed } from '@angular/core/testing';

import { OfferLetterService } from './offer-letter.service';

describe('OfferLetterService', () => {
	let service: OfferLetterService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(OfferLetterService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
