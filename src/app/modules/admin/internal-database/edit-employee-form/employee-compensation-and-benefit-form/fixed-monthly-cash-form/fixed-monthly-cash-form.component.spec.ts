import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FixedMonthlyCashFormComponent } from './fixed-monthly-cash-form.component';

describe('FixedMonthlyCashFormComponent', () => {
	let component: FixedMonthlyCashFormComponent;
	let fixture: ComponentFixture<FixedMonthlyCashFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [FixedMonthlyCashFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(FixedMonthlyCashFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
