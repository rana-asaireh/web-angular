import { TestBed } from '@angular/core/testing';

import { InternalDatabaseService } from './internal-database.service';

describe('InternalDatabaseService', () => {
	let service: InternalDatabaseService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(InternalDatabaseService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
