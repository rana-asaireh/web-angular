import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewActionDetailsComponent } from './interview-action-details.component';

describe('InterviewActionDetailsComponent', () => {
	let component: InterviewActionDetailsComponent;
	let fixture: ComponentFixture<InterviewActionDetailsComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewActionDetailsComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewActionDetailsComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
