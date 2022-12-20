import { TestBed } from '@angular/core/testing';

import { FiltersV2Service } from './filters-v2.service';

describe('FiltersV2Service', () => {
	let service: FiltersV2Service;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(FiltersV2Service);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
