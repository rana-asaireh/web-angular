import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobSubmitV2Component } from './job-submit-v2.component';

describe('JobSubmitV2Component', () => {
	let component: JobSubmitV2Component;
	let fixture: ComponentFixture<JobSubmitV2Component>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobSubmitV2Component],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobSubmitV2Component);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
