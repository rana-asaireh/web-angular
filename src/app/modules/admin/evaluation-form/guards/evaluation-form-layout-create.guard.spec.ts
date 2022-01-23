import { TestBed } from '@angular/core/testing';

import { EvaluationFormLayoutCreateGuard } from './evaluation-form-layout-create.guard';

describe('EvaluationFormLayoutCreateGuard', () => {
	let guard: EvaluationFormLayoutCreateGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(EvaluationFormLayoutCreateGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
