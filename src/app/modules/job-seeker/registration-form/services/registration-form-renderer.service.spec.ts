import { TestBed } from '@angular/core/testing';

import { RegistrationFormRendererService } from './registration-form-renderer.service';

describe('RegistrationFormRendererService', () => {
	let service: RegistrationFormRendererService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(RegistrationFormRendererService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
