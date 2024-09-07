import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostSliderComponent } from './job-post-slider.component';

describe('JobPostSliderComponent', () => {
	let component: JobPostSliderComponent;
	let fixture: ComponentFixture<JobPostSliderComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostSliderComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostSliderComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
