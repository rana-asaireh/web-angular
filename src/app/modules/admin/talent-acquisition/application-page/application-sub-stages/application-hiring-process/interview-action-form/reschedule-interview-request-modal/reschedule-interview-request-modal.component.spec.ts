import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RescheduleInterviewRequestModalComponent } from './reschedule-interview-request-modal.component';

describe('RescheduleInterviewRequestModalComponent', () => {
	let component: RescheduleInterviewRequestModalComponent;
	let fixture: ComponentFixture<RescheduleInterviewRequestModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [RescheduleInterviewRequestModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(RescheduleInterviewRequestModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
