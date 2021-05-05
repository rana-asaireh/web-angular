import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitSalaryBenefitsFormComponent } from './submit-salary-benefits-form.component';

describe('SubmitSalaryBenefitsFormComponent', () => {
	let component: SubmitSalaryBenefitsFormComponent;
	let fixture: ComponentFixture<SubmitSalaryBenefitsFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitSalaryBenefitsFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitSalaryBenefitsFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
