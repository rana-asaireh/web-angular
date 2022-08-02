import { TestBed } from '@angular/core/testing';

import { SuggestedCandidatesGuard } from './suggested-candidates.guard';

describe('DashboardGuard', () => {
	let guard: SuggestedCandidatesGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(SuggestedCandidatesGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
