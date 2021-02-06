import { TestBed } from '@angular/core/testing';

import { OfferRequisitionService } from './offer-requisition.service';

describe('OfferRequisitionService', () => {
	let service: OfferRequisitionService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(OfferRequisitionService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
