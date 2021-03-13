import { TestBed } from '@angular/core/testing';

import { TalentAcquisitionService } from './talent-acquisition.service';

describe('TalentAcquisitionService', () => {
	let service: TalentAcquisitionService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(TalentAcquisitionService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
