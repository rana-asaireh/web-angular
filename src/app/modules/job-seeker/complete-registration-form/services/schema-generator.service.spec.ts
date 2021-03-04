import { TestBed } from '@angular/core/testing';

import { SchemaGeneratorService } from './schema-generator.service';

describe('SchemaGeneratorService', () => {
	let service: SchemaGeneratorService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(SchemaGeneratorService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
