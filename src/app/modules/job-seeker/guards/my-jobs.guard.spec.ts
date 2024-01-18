import { TestBed } from '@angular/core/testing';

import { MyJobsGuard } from './my-jobs.guard';

describe('MyJobsGuard', () => {
	let guard: MyJobsGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(MyJobsGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
