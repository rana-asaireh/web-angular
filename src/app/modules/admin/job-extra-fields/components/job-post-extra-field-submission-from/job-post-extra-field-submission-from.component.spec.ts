import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostExtraFieldSubmissionFromComponent } from './job-post-extra-field-submission-from.component';

describe('InputBuilderModalComponent', () => {
	let component: JobPostExtraFieldSubmissionFromComponent;
	let fixture: ComponentFixture<JobPostExtraFieldSubmissionFromComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostExtraFieldSubmissionFromComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostExtraFieldSubmissionFromComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
