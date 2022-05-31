import { TestBed } from '@angular/core/testing';

import { SurveyBuilderLayoutListGuard } from './survey-builder-layout-list.guard';

describe('SurveyBuilderLayoutListGuard', () => {
	let guard: SurveyBuilderLayoutListGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(SurveyBuilderLayoutListGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
