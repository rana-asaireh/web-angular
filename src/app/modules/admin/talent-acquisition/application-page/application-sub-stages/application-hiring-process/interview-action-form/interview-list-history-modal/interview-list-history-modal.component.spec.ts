import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewListHistoryModalComponent } from './interview-list-history-modal.component';

describe('InterviewListHistoryModalComponent', () => {
	let component: InterviewListHistoryModalComponent;
	let fixture: ComponentFixture<InterviewListHistoryModalComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewListHistoryModalComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewListHistoryModalComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
