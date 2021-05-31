import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaryBenefitsComponent } from './salary-benefits.component';

describe('SalaryBenefitsComponent', () => {
	let component: SalaryBenefitsComponent;
	let fixture: ComponentFixture<SalaryBenefitsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SalaryBenefitsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SalaryBenefitsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
