import { TestBed } from '@angular/core/testing';

import { InviewsGuard } from './inviews.guard';

describe('InviewsGuard', () => {
	let guard: InviewsGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(InviewsGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
