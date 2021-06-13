import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SharedJobUploadedCvsListComponent } from './shared-job-uploaded-cvs-list.component';

describe('SharedJobUploadedCvsListComponent', () => {
	let component: SharedJobUploadedCvsListComponent;
	let fixture: ComponentFixture<SharedJobUploadedCvsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SharedJobUploadedCvsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SharedJobUploadedCvsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
