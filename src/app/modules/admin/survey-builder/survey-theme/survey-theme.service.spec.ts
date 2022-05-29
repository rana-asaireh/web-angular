import { TestBed } from '@angular/core/testing';

import { EvaluationFormThemeService } from './evaluation-form-theme.service';

describe('EvaluationFormThemeService', () => {
	let service: EvaluationFormThemeService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(EvaluationFormThemeService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
