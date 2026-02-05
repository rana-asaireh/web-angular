import { TestBed } from '@angular/core/testing';

import { JobSubmitV2Service } from './job-submit-v2.service';

describe('JobSubmitV2Service', () => {
	let service: JobSubmitV2Service;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(JobSubmitV2Service);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
