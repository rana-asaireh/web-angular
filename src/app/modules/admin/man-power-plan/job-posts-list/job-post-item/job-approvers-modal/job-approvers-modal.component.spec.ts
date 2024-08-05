import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobApproversModalComponent } from './job-approvers-modal.component';

describe('JobApproversModalComponent', () => {
	let component: JobApproversModalComponent;
	let fixture: ComponentFixture<JobApproversModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobApproversModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobApproversModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
