import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostNumberComponent } from './job-post-number.component';

describe('JobPostNumberComponent', () => {
	let component: JobPostNumberComponent;
	let fixture: ComponentFixture<JobPostNumberComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostNumberComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostNumberComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
