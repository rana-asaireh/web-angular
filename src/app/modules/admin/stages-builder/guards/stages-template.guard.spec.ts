import { TestBed } from '@angular/core/testing';

import { StagesTemplateGuard } from './stages-template.guard';

describe('StagesTemplateGuard', () => {
	let guard: StagesTemplateGuard;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		guard = TestBed.inject(StagesTemplateGuard);
	});

	it('should be created', () => {
		expect(guard).toBeTruthy();
	});
});
