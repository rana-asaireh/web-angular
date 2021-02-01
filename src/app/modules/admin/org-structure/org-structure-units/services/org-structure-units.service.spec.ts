import { TestBed } from '@angular/core/testing';

import { OrgStructureUnitsService } from './org-structure-units.service';

describe('OrgStructureUnitsService', () => {
	let service: OrgStructureUnitsService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(OrgStructureUnitsService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
