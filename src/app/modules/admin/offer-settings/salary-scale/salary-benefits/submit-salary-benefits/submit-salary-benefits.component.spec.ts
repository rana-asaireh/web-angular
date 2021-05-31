import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitSalaryBenefitsComponent } from './submit-salary-benefits.component';

describe('SubmitSalaryBenefitsComponent', () => {
	let component: SubmitSalaryBenefitsComponent;
	let fixture: ComponentFixture<SubmitSalaryBenefitsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitSalaryBenefitsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitSalaryBenefitsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
