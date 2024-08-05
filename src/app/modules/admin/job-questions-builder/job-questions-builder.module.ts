import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobQuestionsBuilderRoutingModule } from './job-questions-builder-routing.module';
import { JobQuestionsBuilderListComponent } from './job-questions-builder-list/job-questions-builder-list.component';
import { SharedModule } from '@shared/shared.module';
import { SubmitJobQuestionGroupComponent } from './submit-job-question-group/submit-job-question-group.component';
import { SubmitJobQuestionGroupFormComponent } from './submit-job-question-group/submit-job-question-group-form/submit-job-question-group-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { JobQuestionsBuilderItemComponent } from './job-questions-builder-item/job-questions-builder-item.component';

@NgModule({
	declarations: [
		JobQuestionsBuilderListComponent,
		SubmitJobQuestionGroupComponent,
		SubmitJobQuestionGroupFormComponent,
		JobQuestionsBuilderItemComponent,
	],
	imports: [CommonModule, JobQuestionsBuilderRoutingModule, SharedModule, ReactiveFormsModule],
})
export class JobQuestionsBuilderModule {}
