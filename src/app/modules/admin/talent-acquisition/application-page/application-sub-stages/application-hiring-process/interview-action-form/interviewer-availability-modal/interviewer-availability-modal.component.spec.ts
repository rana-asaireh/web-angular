import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewerAvailabilityModalComponent } from './interviewer-availability-modal.component';

describe('InterviewerAvailabilityModalComponent', () => {
	let component: InterviewerAvailabilityModalComponent;
	let fixture: ComponentFixture<InterviewerAvailabilityModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewerAvailabilityModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewerAvailabilityModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
