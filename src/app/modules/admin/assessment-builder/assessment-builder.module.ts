import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AssessmentBuilderRoutingModule } from './assessment-builder-routing.module';
import { AssessmentsListComponent } from './assessments-list/assessments-list.component';
import { AssessmentFormComponent } from './assessment-form/assessment-form.component';
import { SharedModule } from '@shared/shared.module';
import {
	NgbButtonsModule,
	NgbCollapseModule,
	NgbDatepickerModule,
	NgbModule,
	NgbTooltipModule,
} from '@ng-bootstrap/ng-bootstrap';
import { ReactiveFormsModule } from '@angular/forms';
import { AssessmentQuestionComponent } from './assessment-form/assessment-question/assessment-question.component';

@NgModule({
	declarations: [AssessmentsListComponent, AssessmentFormComponent, AssessmentQuestionComponent],
	imports: [
		CommonModule,
		AssessmentBuilderRoutingModule,
		SharedModule,
		NgbModule,
		NgbTooltipModule,
		ReactiveFormsModule,
		NgbCollapseModule,
		NgbButtonsModule,
		NgbDatepickerModule,
	],
	exports: [SharedModule],
})
export class AssessmentBuilderModule {}
