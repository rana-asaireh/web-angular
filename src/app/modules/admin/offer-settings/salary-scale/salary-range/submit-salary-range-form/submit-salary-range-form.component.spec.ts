import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubmitSalaryRangeFormComponent } from './submit-salary-range-form.component';

describe('SubmitSalaryRangeFormComponent', () => {
	let component: SubmitSalaryRangeFormComponent;
	let fixture: ComponentFixture<SubmitSalaryRangeFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [SubmitSalaryRangeFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(SubmitSalaryRangeFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
