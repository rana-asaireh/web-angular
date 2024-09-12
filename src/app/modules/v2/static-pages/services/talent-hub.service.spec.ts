import { TestBed } from '@angular/core/testing';

import { TalentHubService } from './talent-hub.service';

describe('TalentHubService', () => {
	let service: TalentHubService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(TalentHubService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
