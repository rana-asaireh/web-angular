import { TestBed } from '@angular/core/testing';

import { InternalDatabaseGuard } from './internal-database.guard';

describe('InternalDatabaseGuard', () => {
	let guard: InternalDatabaseGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(InternalDatabaseGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
