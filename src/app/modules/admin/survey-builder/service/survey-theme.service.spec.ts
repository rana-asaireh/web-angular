import { TestBed } from '@angular/core/testing';

import { SurveyThemeService } from './survey-theme.service';

describe('SurveyThemeService', () => {
	let service: SurveyThemeService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(SurveyThemeService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
