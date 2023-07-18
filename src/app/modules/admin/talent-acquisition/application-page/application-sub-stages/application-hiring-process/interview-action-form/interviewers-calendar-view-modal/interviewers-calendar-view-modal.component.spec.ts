import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewersCalendarViewModalComponent } from './interviewers-calendar-view-modal.component';

describe('InterviewersCalendarViewModalComponent', () => {
	let component: InterviewersCalendarViewModalComponent;
	let fixture: ComponentFixture<InterviewersCalendarViewModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewersCalendarViewModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewersCalendarViewModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
