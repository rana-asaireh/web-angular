import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostsSliderComponent } from './job-posts-slider.component';

describe('JobPostsSliderComponent', () => {
	let component: JobPostsSliderComponent;
	let fixture: ComponentFixture<JobPostsSliderComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostsSliderComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostsSliderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
