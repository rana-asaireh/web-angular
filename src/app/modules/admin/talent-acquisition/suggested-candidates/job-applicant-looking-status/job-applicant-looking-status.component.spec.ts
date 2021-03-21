import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobApplicantLookingStatusComponent } from './job-applicant-looking-status.component';

describe('JobApplicantLookingStatusComponent', () => {
	let component: JobApplicantLookingStatusComponent;
	let fixture: ComponentFixture<JobApplicantLookingStatusComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobApplicantLookingStatusComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobApplicantLookingStatusComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
