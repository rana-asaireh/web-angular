import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeJobDetailsFormModalComponent } from './employee-job-details-form-modal.component';

describe('EmployeeJobDetailsFormModalComponent', () => {
	let component: EmployeeJobDetailsFormModalComponent;
	let fixture: ComponentFixture<EmployeeJobDetailsFormModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployeeJobDetailsFormModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployeeJobDetailsFormModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
