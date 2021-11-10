import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeJobDetailsFormComponent } from './employee-job-details-form.component';

describe('EmployeeJobDetailsFormComponent', () => {
	let component: EmployeeJobDetailsFormComponent;
	let fixture: ComponentFixture<EmployeeJobDetailsFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployeeJobDetailsFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployeeJobDetailsFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
