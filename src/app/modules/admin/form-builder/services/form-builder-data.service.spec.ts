import { TestBed } from '@angular/core/testing';

import { FormBuilderDataService } from './form-builder-data.service';

describe('FormBuilderDataService', () => {
	let service: FormBuilderDataService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(FormBuilderDataService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
