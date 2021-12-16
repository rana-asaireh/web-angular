import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostPrettyStatusComponent } from './job-post-pretty-status.component';

describe('JobPostPrettyStatusComponent', () => {
	let component: JobPostPrettyStatusComponent;
	let fixture: ComponentFixture<JobPostPrettyStatusComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostPrettyStatusComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostPrettyStatusComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
