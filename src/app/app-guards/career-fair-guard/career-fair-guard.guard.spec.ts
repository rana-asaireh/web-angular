import { TestBed } from '@angular/core/testing';

import { CareerFairGuard } from './career-fair-guard.guard';

describe('CareerFairGuard', () => {
	let guard: CareerFairGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(CareerFairGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
