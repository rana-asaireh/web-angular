import { TestBed } from '@angular/core/testing';

import { UpdateSalaryScaleGuard } from './update.guard';

describe('UpdateSalaryScaleGuard', () => {
	let guard: UpdateSalaryScaleGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(UpdateSalaryScaleGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
