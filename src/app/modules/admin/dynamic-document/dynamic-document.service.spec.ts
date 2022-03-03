import { TestBed } from '@angular/core/testing';

import { DynamicDocumentService } from './dynamic-document.service';

describe('DynamicDocumentService', () => {
	let service: DynamicDocumentService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(DynamicDocumentService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
