import { TestBed } from '@angular/core/testing';

import { SurveyLayoutCreateGuard } from './survey-layout-create.guard';

describe('SurveyLayoutCreateGuard', () => {
	let guard: SurveyLayoutCreateGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(SurveyLayoutCreateGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
