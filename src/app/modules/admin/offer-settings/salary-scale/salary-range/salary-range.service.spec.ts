import { TestBed } from '@angular/core/testing';

import { SalaryRangeService } from './salary-range.service';

describe('SalaryRangeService', () => {
	let service: SalaryRangeService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(SalaryRangeService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
