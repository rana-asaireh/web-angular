import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostSubmitComponent } from './job-post-submit.component';

describe('JobPostSubmitComponent', () => {
	let component: JobPostSubmitComponent;
	let fixture: ComponentFixture<JobPostSubmitComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostSubmitComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostSubmitComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
