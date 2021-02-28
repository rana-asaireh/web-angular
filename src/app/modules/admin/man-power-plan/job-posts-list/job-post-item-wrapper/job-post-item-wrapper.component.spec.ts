import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostItemWrapperComponent } from './job-post-item-wrapper.component';

describe('JobPostItemWrapperComponent', () => {
	let component: JobPostItemWrapperComponent;
	let fixture: ComponentFixture<JobPostItemWrapperComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostItemWrapperComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostItemWrapperComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
