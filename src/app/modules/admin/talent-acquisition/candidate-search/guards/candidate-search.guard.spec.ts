import { TestBed } from '@angular/core/testing';

import { CandidateSearchGuard } from './candidate-search.guard';

describe('CandidateSearchGuard', () => {
	let guard: CandidateSearchGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(CandidateSearchGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
