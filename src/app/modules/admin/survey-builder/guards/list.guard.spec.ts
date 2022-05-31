import { TestBed } from '@angular/core/testing';

import { SurveyListGuard } from './list.guard';

describe('SurveyListGuard', () => {
	let guard: SurveyListGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(SurveyListGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
