import { TestBed } from '@angular/core/testing';

import { CareerFairEventsService } from './career-fair-events.service';

describe('CareerFairEventsService', () => {
	let service: CareerFairEventsService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(CareerFairEventsService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
