import { TestBed } from '@angular/core/testing';

import { TalentAquisitionService } from './talent-aquisition.service';

describe('TalentAquisitionService', () => {
	let service: TalentAquisitionService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(TalentAquisitionService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
