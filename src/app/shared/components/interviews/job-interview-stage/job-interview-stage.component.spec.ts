import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JobInterviewStageComponent } from './job-interview-stage.component';

describe('JobInterviewStageComponent', () => {
	let component: JobInterviewStageComponent;
	let fixture: ComponentFixture<JobInterviewStageComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [JobInterviewStageComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(JobInterviewStageComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
