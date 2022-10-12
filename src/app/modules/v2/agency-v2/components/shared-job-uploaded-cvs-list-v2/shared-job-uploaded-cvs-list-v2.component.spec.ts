import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedJobUploadedCvsListV2Component } from './shared-job-uploaded-cvs-list-v2.component';

describe('SharedJobUploadedCvsListV2Component', () => {
	let component: SharedJobUploadedCvsListV2Component;
	let fixture: ComponentFixture<SharedJobUploadedCvsListV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedJobUploadedCvsListV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedJobUploadedCvsListV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
