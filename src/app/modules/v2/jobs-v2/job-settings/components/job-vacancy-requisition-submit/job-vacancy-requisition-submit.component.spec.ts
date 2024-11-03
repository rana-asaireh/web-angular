import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobVacancyRequisitionSubmitComponent } from './job-vacancy-requisition-submit.component';

describe('JobVacancyRequisitionSubmitComponent', () => {
	let component: JobVacancyRequisitionSubmitComponent;
	let fixture: ComponentFixture<JobVacancyRequisitionSubmitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobVacancyRequisitionSubmitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobVacancyRequisitionSubmitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
