import { TestBed } from '@angular/core/testing';

import { NoticePeriodsService } from './notice-periods.service';

describe('NoticePeriodsService', () => {
	let service: NoticePeriodsService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(NoticePeriodsService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
