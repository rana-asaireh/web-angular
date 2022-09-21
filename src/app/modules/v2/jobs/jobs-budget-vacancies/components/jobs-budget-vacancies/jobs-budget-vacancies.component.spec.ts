import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobsBudgetVacanciesComponent } from './jobs-budget-vacancies.component';

describe('JobsBudgetVacanciesComponent', () => {
	let component: JobsBudgetVacanciesComponent;
	let fixture: ComponentFixture<JobsBudgetVacanciesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobsBudgetVacanciesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobsBudgetVacanciesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
