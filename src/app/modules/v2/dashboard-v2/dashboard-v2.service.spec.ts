import { TestBed } from '@angular/core/testing';

import { DashboardV2Service } from './dashboard-v2.service';

describe('DashboardV2Service', () => {
	let service: DashboardV2Service;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(DashboardV2Service);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
