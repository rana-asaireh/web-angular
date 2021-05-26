import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalaryBenefitsListComponent } from './salary-benefits-list.component';

describe('SalaryBenefitsListComponent', () => {
	let component: SalaryBenefitsListComponent;
	let fixture: ComponentFixture<SalaryBenefitsListComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SalaryBenefitsListComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SalaryBenefitsListComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
