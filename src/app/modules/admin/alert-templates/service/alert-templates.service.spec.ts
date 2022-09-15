import { TestBed } from '@angular/core/testing';

import { AlertTemplatesService } from './alert-templates.service';

describe('AlertTemplatesService', () => {
	let service: AlertTemplatesService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(AlertTemplatesService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
