import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { SharedModule } from '@shared/shared.module';
import { AssessmentSubmissionComponent } from './assessment-submission/assessment-submission.component';
import { AssessmentsRoutingModule } from './assessments-routing.module';
import { AssessmentSubmissionQuestionComponent } from './assessment-submission/assessment-submission-question/assessment-submission-question.component';
import { QuestionTimerComponent } from './assessment-submission/question-timer/question-timer.component';

@NgModule({
	declarations: [AssessmentSubmissionComponent, AssessmentSubmissionQuestionComponent, QuestionTimerComponent],
	imports: [CommonModule, AssessmentsRoutingModule, SharedModule, ReactiveFormsModule, NgbModule],
	exports: [],
})
export class AssessmentsModule {}
