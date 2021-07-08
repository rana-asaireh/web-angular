import { TestBed } from '@angular/core/testing';

import { CandidateProfileGuard } from './candidate-profile.guard';

describe('CandidateProfileGuard', () => {
	let guard: CandidateProfileGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(CandidateProfileGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
