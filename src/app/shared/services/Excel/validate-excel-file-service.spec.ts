import { TestBed } from '@angular/core/testing';

import { ValidateExcelFileService } from './validate-excel-file.service';

describe('ValidateExcelFileService', () => {
	let service: ValidateExcelFileService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(ValidateExcelFileService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
