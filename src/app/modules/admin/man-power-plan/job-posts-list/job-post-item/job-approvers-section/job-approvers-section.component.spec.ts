import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobApproversSectionComponent } from './job-approvers-section.component';

describe('JobApproversSectionComponent', () => {
	let component: JobApproversSectionComponent;
	let fixture: ComponentFixture<JobApproversSectionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobApproversSectionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobApproversSectionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
