import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContractPeriodsComponent } from './contract-periods.component';

describe('ContractPeriodsComponent', () => {
	let component: ContractPeriodsComponent;
	let fixture: ComponentFixture<ContractPeriodsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [ContractPeriodsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(ContractPeriodsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
