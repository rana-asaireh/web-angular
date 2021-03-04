import { TestBed } from '@angular/core/testing';

import { JobPostFieldService } from './job-post-field.service';

describe('JobPostFieldService', () => {
	let service: JobPostFieldService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(JobPostFieldService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
