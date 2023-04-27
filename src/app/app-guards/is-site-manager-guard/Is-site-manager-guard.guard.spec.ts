import { TestBed } from '@angular/core/testing';

import { IsSiteManagerGuard } from './is-site-manager-guard.guard';

describe('IsSiteManagerGuard', () => {
	let guard: IsSiteManagerGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(IsSiteManagerGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
