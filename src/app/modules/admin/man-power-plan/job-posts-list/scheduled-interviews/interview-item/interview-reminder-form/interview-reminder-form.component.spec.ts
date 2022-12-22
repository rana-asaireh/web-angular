import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewReminderFormFormComponent } from './interview-reminder-form.component';

describe('InterviewReminderFormFormComponent', () => {
	let component: InterviewReminderFormFormComponent;
	let fixture: ComponentFixture<InterviewReminderFormFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewReminderFormFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewReminderFormFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
