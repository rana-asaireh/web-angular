import { TestBed } from '@angular/core/testing';

import { EvaluationFormLayoutUpdateGuard } from './evaluation-form-layout-update.guard';

describe('EvaluationFormLayoutUpdateGuard', () => {
	let guard: EvaluationFormLayoutUpdateGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(EvaluationFormLayoutUpdateGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
