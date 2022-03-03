import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewSlotDetailsComponent } from './interview-slot-details.component';

describe('InterviewSlotDetailsComponent', () => {
	let component: InterviewSlotDetailsComponent;
	let fixture: ComponentFixture<InterviewSlotDetailsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewSlotDetailsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewSlotDetailsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
