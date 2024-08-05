import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewDateTimePopUpComponent } from './interview-date-time-pop-up.component';

describe('InterviewDateTimePopUpComponent', () => {
	let component: InterviewDateTimePopUpComponent;
	let fixture: ComponentFixture<InterviewDateTimePopUpComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewDateTimePopUpComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewDateTimePopUpComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
