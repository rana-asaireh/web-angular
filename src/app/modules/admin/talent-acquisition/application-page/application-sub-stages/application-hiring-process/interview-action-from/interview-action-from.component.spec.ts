import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewActionComponent } from './interview-action-from.component';

describe('InterviewActionComponent', () => {
	let component: InterviewActionComponent;
	let fixture: ComponentFixture<InterviewActionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewActionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewActionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
