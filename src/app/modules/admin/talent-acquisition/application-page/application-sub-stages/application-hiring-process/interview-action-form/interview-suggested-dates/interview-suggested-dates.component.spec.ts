import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewSuggestedDatesComponent } from './interview-suggested-dates.component';

describe('InterviewSuggestedDatesComponent', () => {
	let component: InterviewSuggestedDatesComponent;
	let fixture: ComponentFixture<InterviewSuggestedDatesComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewSuggestedDatesComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewSuggestedDatesComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
