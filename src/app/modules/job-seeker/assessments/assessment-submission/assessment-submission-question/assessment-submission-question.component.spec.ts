import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AssessmentSubmissionQuestionComponent } from './assessment-submission-question.component';

describe('AssessmentSubmissionQuestionComponent', () => {
	let component: AssessmentSubmissionQuestionComponent;
	let fixture: ComponentFixture<AssessmentSubmissionQuestionComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			declarations: [AssessmentSubmissionQuestionComponent],
		}).compileComponents();
	});

	beforeEach(() => {
		fixture = TestBed.createComponent(AssessmentSubmissionQuestionComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
