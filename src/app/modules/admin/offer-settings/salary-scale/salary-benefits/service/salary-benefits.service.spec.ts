import { TestBed } from '@angular/core/testing';

import { SalaryBenefitsService } from './salary-benefits.service';

describe('SalaryBenefitsService', () => {
	let service: SalaryBenefitsService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(SalaryBenefitsService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
