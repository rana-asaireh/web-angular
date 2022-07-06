import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingInterviewDefaultValuesFormComponent } from './meeting-interview-default-values-form.component';

describe('MeetingInterviewDefaultValuesFormComponent', () => {
	let component: MeetingInterviewDefaultValuesFormComponent;
	let fixture: ComponentFixture<MeetingInterviewDefaultValuesFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [MeetingInterviewDefaultValuesFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(MeetingInterviewDefaultValuesFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
