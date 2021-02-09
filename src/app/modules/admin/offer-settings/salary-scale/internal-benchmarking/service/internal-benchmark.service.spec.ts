import { TestBed } from '@angular/core/testing';

import { InternalBenchmarkService } from './internal-benchmark.service';

describe('InternalBenchmarkService', () => {
	let service: InternalBenchmarkService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(InternalBenchmarkService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
