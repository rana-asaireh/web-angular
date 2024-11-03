import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobsBudgetVacancyApprovalV2Component } from './jobs-budget-vacancy-approval-v2.component';

describe('JobsBudgetVacancyApprovalV2Component', () => {
	let component: JobsBudgetVacancyApprovalV2Component;
	let fixture: ComponentFixture<JobsBudgetVacancyApprovalV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobsBudgetVacancyApprovalV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobsBudgetVacancyApprovalV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
