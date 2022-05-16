import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployeeCompensationAndBenefitFormModalComponent } from './employee-compensation-and-benefit-form-modal.component';

describe('EmployeeCompensationAndBenefitFormModalComponent', () => {
	let component: EmployeeCompensationAndBenefitFormModalComponent;
	let fixture: ComponentFixture<EmployeeCompensationAndBenefitFormModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployeeCompensationAndBenefitFormModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployeeCompensationAndBenefitFormModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
