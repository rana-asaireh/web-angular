import { TestBed } from '@angular/core/testing';

import { RegistrationFormCategoriesService } from './registration-form-categories.service';

describe('RegistrationFormCategoriesService', () => {
	let service: RegistrationFormCategoriesService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(RegistrationFormCategoriesService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
