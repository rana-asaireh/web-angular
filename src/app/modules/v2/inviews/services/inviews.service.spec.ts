import { TestBed } from '@angular/core/testing';

import { InviewsService } from './inviews.service';

describe('InviewsService', () => {
	let service: InviewsService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(InviewsService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
