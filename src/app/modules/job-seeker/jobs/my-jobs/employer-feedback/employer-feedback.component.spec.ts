import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmployerFeedbackComponent } from './employer-feedback.component';

describe('EmployerFeedbackComponent', () => {
	let component: EmployerFeedbackComponent;
	let fixture: ComponentFixture<EmployerFeedbackComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [EmployerFeedbackComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(EmployerFeedbackComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
