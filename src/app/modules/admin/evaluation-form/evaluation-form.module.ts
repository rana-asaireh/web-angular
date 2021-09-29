import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';

import { EvaluationFormRoutingModule } from './evaluation-form-routing.module';
import { EvaluationFormsListComponent } from './evaluation-forms-list/evaluation-forms-list.component';
import { SubmitEvaluationComponent } from './submit-evaluation/submit-evaluation.component';
import { StandardEvaluationComponent } from './standard-evaluation/standard-evaluation.component';
import { SubmitEvaluationFormComponent } from './submit-evaluation/submit-evaluation-form/submit-evaluation-form.component';
import { StandardEvaluationFormComponent } from './standard-evaluation/standard-evaluation-form/standard-evaluation-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { SelectCategoryComponent } from './submit-evaluation/select-category/select-category.component';
import { FormTopSectionComponent } from './submit-evaluation/form-top-section/form-top-section.component';
import { CriteriaFormComponent } from './submit-evaluation/criteria-form/criteria-form.component';
import { AddCategoryFormComponent } from './submit-evaluation/select-category/add-category-form/add-category-form.component';
import { StandardEvaluationFormHeadComponent } from './standard-evaluation/standard-evaluation-form-head/standard-evaluation-form-head.component';
import { StandardEvaluationFormCategoryComponent } from './standard-evaluation/standard-evaluation-form-category/standard-evaluation-form-category.component';
import { StandardEvaluationFormCriteriaComponent } from './standard-evaluation/standard-evaluation-form-criteria/standard-evaluation-form-criteria.component';
import { NgbButtonsModule } from '@ng-bootstrap/ng-bootstrap';
import { MarkingCriteriaFormComponent } from './submit-evaluation/marking-criteria-form/marking-criteria-form.component';
import { EvaluationRecommendationComponent } from './submit-evaluation/evaluation-recommendation/evaluation-recommendation.component';
import { InterviewerInformationFormComponent } from './standard-evaluation/interviewer-information-form/interviewer-information-form.component';

@NgModule({
	declarations: [
		EvaluationFormsListComponent,
		SubmitEvaluationComponent,
		StandardEvaluationComponent,
		SubmitEvaluationFormComponent,
		StandardEvaluationFormComponent,
		SelectCategoryComponent,
		FormTopSectionComponent,
		CriteriaFormComponent,
		AddCategoryFormComponent,
		StandardEvaluationFormHeadComponent,
		StandardEvaluationFormCategoryComponent,
		StandardEvaluationFormCriteriaComponent,
		MarkingCriteriaFormComponent,
		EvaluationRecommendationComponent,
		InterviewerInformationFormComponent,
	],
	imports: [CommonModule, EvaluationFormRoutingModule, SharedModule, ReactiveFormsModule, NgbButtonsModule],
	exports: [StandardEvaluationFormComponent],
})
export class EvaluationFormModule {}
