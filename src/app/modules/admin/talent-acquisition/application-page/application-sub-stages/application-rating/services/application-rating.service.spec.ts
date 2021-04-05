import { TestBed } from '@angular/core/testing';

import { ApplicationRatingService } from './application-rating.service';

describe('ApplicationRatingService', () => {
	let service: ApplicationRatingService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(ApplicationRatingService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
