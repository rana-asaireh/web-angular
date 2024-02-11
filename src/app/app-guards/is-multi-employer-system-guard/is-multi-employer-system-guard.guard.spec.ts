import { TestBed } from '@angular/core/testing';

import { IsMultiEmployerSystemGuard } from './is-multi-employer-system-guard.guard';

describe('IsMultiEmployerSystemGuard', () => {
	let guard: IsMultiEmployerSystemGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(IsMultiEmployerSystemGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
