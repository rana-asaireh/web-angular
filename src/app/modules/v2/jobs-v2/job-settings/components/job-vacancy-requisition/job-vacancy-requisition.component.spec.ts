import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobVacancyRequisitionComponent } from './job-vacancy-requisition.component';

describe('JobVacancyRequisitionComponent', () => {
	let component: JobVacancyRequisitionComponent;
	let fixture: ComponentFixture<JobVacancyRequisitionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobVacancyRequisitionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobVacancyRequisitionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
