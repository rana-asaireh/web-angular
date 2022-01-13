import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostSelectionComponent } from './job-post-selection.component';

describe('JobPostItemWrapperComponent', () => {
	let component: JobPostSelectionComponent;
	let fixture: ComponentFixture<JobPostSelectionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostSelectionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostSelectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
