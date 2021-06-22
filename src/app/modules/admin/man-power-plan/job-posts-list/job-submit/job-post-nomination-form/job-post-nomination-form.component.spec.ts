import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostNominationFormComponent } from './job-post-nomination-form.component';

describe('JobPostNominationFormComponent', () => {
	let component: JobPostNominationFormComponent;
	let fixture: ComponentFixture<JobPostNominationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostNominationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostNominationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
