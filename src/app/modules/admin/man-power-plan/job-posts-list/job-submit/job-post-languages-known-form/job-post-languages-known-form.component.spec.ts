import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostLanguagesKnownFormComponent } from './job-post-languages-known-form.component';

describe('JobPostLanguagesKnownFormComponent', () => {
	let component: JobPostLanguagesKnownFormComponent;
	let fixture: ComponentFixture<JobPostLanguagesKnownFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostLanguagesKnownFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostLanguagesKnownFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
