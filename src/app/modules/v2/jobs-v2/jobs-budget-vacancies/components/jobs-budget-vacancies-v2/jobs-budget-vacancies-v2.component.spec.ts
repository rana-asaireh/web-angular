import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobsBudgetVacanciesV2Component } from './jobs-budget-vacancies-v2.component';

describe('JobsBudgetVacanciesV2Component', () => {
	let component: JobsBudgetVacanciesV2Component;
	let fixture: ComponentFixture<JobsBudgetVacanciesV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobsBudgetVacanciesV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobsBudgetVacanciesV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
