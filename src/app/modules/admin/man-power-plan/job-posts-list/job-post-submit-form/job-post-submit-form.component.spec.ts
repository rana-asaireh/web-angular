import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostSubmitFormComponent } from './job-post-submit-form.component';

describe('JobPostSubmitFormComponent', () => {
	let component: JobPostSubmitFormComponent;
	let fixture: ComponentFixture<JobPostSubmitFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostSubmitFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostSubmitFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
