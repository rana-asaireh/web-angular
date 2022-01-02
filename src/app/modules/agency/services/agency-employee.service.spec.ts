import { TestBed } from '@angular/core/testing';

import { AgencyEmployeeService } from './agency-employee.service';

describe('AgencyEmployeeService', () => {
	let service: AgencyEmployeeService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(AgencyEmployeeService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
