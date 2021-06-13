import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostDetailsPageComponent } from './job-post-details-page.component';

describe('JobPostDetailsPageComponent', () => {
	let component: JobPostDetailsPageComponent;
	let fixture: ComponentFixture<JobPostDetailsPageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostDetailsPageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostDetailsPageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
