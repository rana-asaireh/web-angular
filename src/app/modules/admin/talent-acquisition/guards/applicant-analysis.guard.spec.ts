import { TestBed } from '@angular/core/testing';

import { ApplicantAnalysisGuard } from './applicant-analysis.guard';

describe('DashboardGuard', () => {
	let guard: ApplicantAnalysisGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(ApplicantAnalysisGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
