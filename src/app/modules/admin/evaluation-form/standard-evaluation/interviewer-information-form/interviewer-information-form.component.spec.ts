import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InterviewerInformationFormComponent } from './interviewer-information-form.component';

describe('InterviewerInformationFormComponent', () => {
	let component: InterviewerInformationFormComponent;
	let fixture: ComponentFixture<InterviewerInformationFormComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [InterviewerInformationFormComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(InterviewerInformationFormComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
