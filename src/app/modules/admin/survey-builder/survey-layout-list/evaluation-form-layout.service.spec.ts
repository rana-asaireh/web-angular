import { TestBed } from '@angular/core/testing';

import { EvaluationFormLayoutService } from './evaluation-form-layout.service';

describe('EvaluationFormLayoutService', () => {
	let service: EvaluationFormLayoutService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(EvaluationFormLayoutService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
