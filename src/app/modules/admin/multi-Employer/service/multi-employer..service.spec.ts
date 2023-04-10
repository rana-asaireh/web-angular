import { TestBed } from '@angular/core/testing';

import { MultiEmployerService } from './multi-employer..service';

describe('MultiEmployerService', () => {
	let service: MultiEmployerService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(MultiEmployerService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
