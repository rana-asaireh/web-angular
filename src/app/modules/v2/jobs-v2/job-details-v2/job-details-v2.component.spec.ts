import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobDetailsV2Component } from './job-details-v2.component';

describe('JobDetailsV2Component', () => {
	let component: JobDetailsV2Component;
	let fixture: ComponentFixture<JobDetailsV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobDetailsV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobDetailsV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
