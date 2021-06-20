import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobPostFieldComponent } from './job-post-field.component';

describe('JobPostFieldComponent', () => {
	let component: JobPostFieldComponent;
	let fixture: ComponentFixture<JobPostFieldComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobPostFieldComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobPostFieldComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
