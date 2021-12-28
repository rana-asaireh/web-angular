import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeCompensationAndBenefitFormComponent } from './employee-compensation-and-benefit-form.component';

describe('EmployeeCompensationAndBenefitFormComponent', () => {
	let component: EmployeeCompensationAndBenefitFormComponent;
	let fixture: ComponentFixture<EmployeeCompensationAndBenefitFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployeeCompensationAndBenefitFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployeeCompensationAndBenefitFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
