import { TestBed } from '@angular/core/testing';

import { GeoMapDataService } from './geo-map-data.service';

describe('GeoMapDataService', () => {
	let service: GeoMapDataService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(GeoMapDataService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
