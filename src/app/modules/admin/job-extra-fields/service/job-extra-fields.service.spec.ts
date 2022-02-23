import { TestBed } from '@angular/core/testing';

import { JobExtraFieldsService } from './job-extra-fields.service';

describe('JobExtraFieldsService', () => {
	let service: JobExtraFieldsService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(JobExtraFieldsService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
