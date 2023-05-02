import { TestBed } from '@angular/core/testing';
import { IsNotSiteManagerAndIsNotEmployerGuard } from './not-siteManager-not-employer-guard.guard';

describe('IsNotSiteManagerAndIsNotEmployerGuard', () => {
	let guard: IsNotSiteManagerAndIsNotEmployerGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(IsNotSiteManagerAndIsNotEmployerGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
