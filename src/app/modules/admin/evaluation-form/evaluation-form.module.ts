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
import { StandardEvaluationFormHeadComponent } from './standard-evaluation/standard-evaluation-form-head/standard-evaluation-form-head.component';
import { StandardEvaluationFormCategoryComponent } from './standard-evaluation/standard-evaluation-form-category/standard-evaluation-form-category.component';
import { StandardEvaluationFormCriteriaComponent } from './standard-evaluation/standard-evaluation-form-criteria/standard-evaluation-form-criteria.component';
import { NgbButtonsModule, NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';
import { InterviewerInformationFormComponent } from './standard-evaluation/interviewer-information-form/interviewer-information-form.component';
import { EvaluationFormWrapperComponent } from './evaluation-form-wrapper.component';
import { EvaluationFormLayoutListComponent } from './evaluation-form-layout-list/evaluation-form-layout-list.component';
import { EvaluationFormLayoutEditorComponent } from './evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-editor.component';
import { EvaluationFormLayoutPreviewComponent } from './evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { ContentViewerComponent } from './dynamic-content-viewer';
import { EvaluationFormThemeListComponent } from './evaluation-form-theme/evaluation-form-theme-list/evaluation-form-theme-list.component';
import { EvaluationFormThemeSubmitComponent } from './evaluation-form-theme/evaluation-form-theme-submit/evaluation-form-theme-submit.component';
import { SettingsV2Module } from '@v2/settings-v2/settings-v2.module';
import { EvaluationFormLayoutPreviewModalComponent } from './evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview-modal/evaluation-form-layout-preview-modal.component';
import { EvaluationFormLayoutPreviewScoreComponent } from './evaluation-form-layout-list/evaluation-form-layout-preview-score/evaluation-form-layout-preview-score.component';

@NgModule({
	declarations: [
		EvaluationFormWrapperComponent,
		EvaluationFormsListComponent,
		SubmitEvaluationComponent,
		StandardEvaluationComponent,
		SubmitEvaluationFormComponent,
		StandardEvaluationFormComponent,
		StandardEvaluationFormHeadComponent,
		StandardEvaluationFormCategoryComponent,
		StandardEvaluationFormCriteriaComponent,
		InterviewerInformationFormComponent,
		EvaluationFormLayoutListComponent,
		EvaluationFormLayoutEditorComponent,
		EvaluationFormLayoutPreviewComponent,
		ContentViewerComponent,
		EvaluationFormThemeListComponent,
		EvaluationFormThemeSubmitComponent,
		EvaluationFormLayoutPreviewModalComponent,
		EvaluationFormLayoutPreviewScoreComponent,
	],
	imports: [
		CommonModule,
		EvaluationFormRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		NgbButtonsModule,
		NgbNavModule,
		NgbTooltipModule,
		SettingsV2Module,
	],
	exports: [
		StandardEvaluationFormComponent,
		EvaluationFormLayoutPreviewComponent,
		EvaluationFormLayoutPreviewScoreComponent,
	],
})
export class EvaluationFormModule {}
