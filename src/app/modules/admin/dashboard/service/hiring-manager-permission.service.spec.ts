import { TestBed } from '@angular/core/testing';

import { HiringManagerPermissionService } from './hiring-manager-permission.service';

describe('HiringManagerPermissionService', () => {
	let service: HiringManagerPermissionService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(HiringManagerPermissionService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});
});
