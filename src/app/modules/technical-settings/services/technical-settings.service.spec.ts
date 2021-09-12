import { TestBed } from '@angular/core/testing';

import { TechnicalSettingsService } from './technical-settings.service';

describe('TechnicalSettingsService', () => {
	let service: TechnicalSettingsService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(TechnicalSettingsService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
