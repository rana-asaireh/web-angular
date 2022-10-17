import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewSlotDetailsWithActionComponent } from './interview-slot-details-with-action.component';

describe('InterviewSlotDetailsWithActionComponent', () => {
	let component: InterviewSlotDetailsWithActionComponent;
	let fixture: ComponentFixture<InterviewSlotDetailsWithActionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewSlotDetailsWithActionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewSlotDetailsWithActionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
