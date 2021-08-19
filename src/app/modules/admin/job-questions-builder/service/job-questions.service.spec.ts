import { TestBed } from '@angular/core/testing';

import { JobQuestionsService } from './job-questions.service';

describe('JobQuestionsService', () => {
	let service: JobQuestionsService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(JobQuestionsService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
