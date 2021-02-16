import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DrivingLicenseFormComponent } from './driving-license-form.component';

describe('DrivingLicenseFormComponent', () => {
	let component: DrivingLicenseFormComponent;
	let fixture: ComponentFixture<DrivingLicenseFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [DrivingLicenseFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(DrivingLicenseFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
