import { TestBed } from '@angular/core/testing';

import { BulkFeedbackService } from './bulk-feedback.service';

describe('BulkFeedbackService', () => {
	let service: BulkFeedbackService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(BulkFeedbackService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
