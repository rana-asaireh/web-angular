import { TestBed } from '@angular/core/testing';

import { DefaultPathGuard } from './default-path.guard';

describe('DefaultPathGuard', () => {
	let guard: DefaultPathGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(DefaultPathGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
