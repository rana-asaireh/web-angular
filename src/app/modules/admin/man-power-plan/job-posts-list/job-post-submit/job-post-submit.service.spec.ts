import { TestBed } from '@angular/core/testing';

import { JobPostSubmitService } from './job-post-submit.service';

describe('JobPostSubmitService', () => {
	let service: JobPostSubmitService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(JobPostSubmitService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
