import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitSalaryRangeComponent } from './submit-salary-range.component';

describe('SubmitSalaryRangeComponent', () => {
	let component: SubmitSalaryRangeComponent;
	let fixture: ComponentFixture<SubmitSalaryRangeComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitSalaryRangeComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitSalaryRangeComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
