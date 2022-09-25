import { TestBed } from '@angular/core/testing';

import { SharedV2Service } from './shared-v2.service';

describe('SharedV2Service', () => {
	let service: SharedV2Service;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(SharedV2Service);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
