import { TestBed } from '@angular/core/testing';

import { PictureModalService } from './picture-modal.service';

describe('PictureModalService', () => {
	let service: PictureModalService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(PictureModalService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
