import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AcceptRejectInterviewModalComponent } from './accept-reject-interview-modal.component';

describe('MoveCandidateToNextStageModalComponent', () => {
	let component: AcceptRejectInterviewModalComponent;
	let fixture: ComponentFixture<AcceptRejectInterviewModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AcceptRejectInterviewModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AcceptRejectInterviewModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
