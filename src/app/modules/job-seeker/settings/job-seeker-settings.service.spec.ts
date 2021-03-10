import { TestBed } from '@angular/core/testing';

import { JobSeekerSettingsService } from './job-seeker-settings.service';

describe('JobSeekerSettingsService', () => {
	let service: JobSeekerSettingsService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(JobSeekerSettingsService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
