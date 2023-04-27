import { TestBed } from '@angular/core/testing';

import { IsNotMultiEmployerSystemGuard } from './is-not-multi-employer-system-guard.guard';

describe('IsNotMultiEmployerSystemGuard', () => {
	let guard: IsNotMultiEmployerSystemGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(IsNotMultiEmployerSystemGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
