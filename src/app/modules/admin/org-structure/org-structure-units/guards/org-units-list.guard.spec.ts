import { TestBed } from '@angular/core/testing';

import { OrgUnitsListGuard } from './org-units-list.guard';

describe('OrgUnitsListGuard', () => {
	let guard: OrgUnitsListGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(OrgUnitsListGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
