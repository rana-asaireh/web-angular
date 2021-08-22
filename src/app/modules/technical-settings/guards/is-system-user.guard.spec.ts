import { TestBed } from '@angular/core/testing';

import { IsSystemUserGuard } from './is-system-user.guard';

describe('IsSystemUserGuard', () => {
	let guard: IsSystemUserGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(IsSystemUserGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
