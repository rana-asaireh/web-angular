import { TestBed } from '@angular/core/testing';

import { SurveyLayoutService } from './survey-layout.service';

describe('SurveyLayoutService', () => {
	let service: SurveyLayoutService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(SurveyLayoutService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
