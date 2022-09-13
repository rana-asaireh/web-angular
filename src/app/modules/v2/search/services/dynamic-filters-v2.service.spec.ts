import { TestBed } from '@angular/core/testing';

import { DynamicFiltersV2Service } from './dynamic-filters-v2.service';

describe('DynamicFiltersV2Service', () => {
	let service: DynamicFiltersV2Service;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(DynamicFiltersV2Service);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
