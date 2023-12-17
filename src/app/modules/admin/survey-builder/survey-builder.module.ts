import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { NgbButtonsModule, NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { SurveyBuilderRoutingModule } from './survey-builder-routing.module';
import { SurveyBuilderListComponent } from './survey-builder-list/survey-builder-list.component';
import { SurveyBuilderLayoutListComponent } from './survey-builder-layout-list/survey-builder-layout-list.component';
import { SurveyBuilderThemeListComponent } from './survey-theme/survey-builder-theme-list/survey-builder-theme-list.component';
import { SubmitSurveyComponent } from './submit-survey/submit-survey.component';
import { SubmitSurveyFormComponent } from './submit-survey/submit-survey-form/submit-survey-form.component';
import { StandardSurveyComponent } from './standard-survey/standard-survey.component';
import { StandardSurveyFormComponent } from './standard-survey/standard-survey-form/standard-survey-form.component';
import { StandardSurveyFormCategoryComponent } from './standard-survey/standard-survey-form-category/standard-survey-form-category.component';
import { StandardSurveyFormCriteriaComponent } from './standard-survey/standard-survey-form-criteria/standard-survey-form-criteria.component';
import { StandardSurveyFormHeadComponent } from './standard-survey/standard-survey-form-head/standard-survey-form-head.component';
import { SurveyLayoutEditorComponent } from './survey-builder-layout-list/survey-layout-editor/survey-layout-editor.component';
import { SurveyLayoutPreviewComponent } from './survey-builder-layout-list/survey-layout-editor/survey-layout-preview/survey-layout-preview.component';
import { SurveyThemeSubmitComponent } from './survey-theme/survey-theme-submit/survey-theme-submit.component';
import { ContentViewerComponent } from './dynamic-content-viewer';
import { SettingsV2Module } from '@v2/settings-v2/settings-v2.module';
import { SurveyLayoutPreviewModalComponent } from './survey-builder-layout-list/survey-layout-editor/survey-layout-preview/survey-layout-preview-modal/survey-layout-preview-modal.component';
@NgModule({
	declarations: [
		SurveyBuilderListComponent,
		SurveyBuilderLayoutListComponent,
		SurveyBuilderThemeListComponent,
		SubmitSurveyComponent,
		SubmitSurveyFormComponent,
		StandardSurveyComponent,
		StandardSurveyFormComponent,
		StandardSurveyFormCategoryComponent,
		StandardSurveyFormCriteriaComponent,
		StandardSurveyFormHeadComponent,
		SurveyLayoutEditorComponent,
		SurveyLayoutPreviewComponent,
		SurveyThemeSubmitComponent,
		ContentViewerComponent,
		SurveyLayoutPreviewModalComponent,
	],
	imports: [
		CommonModule,
		SurveyBuilderRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		NgbButtonsModule,
		NgbNavModule,
		SettingsV2Module,
	],
	exports: [SurveyLayoutPreviewComponent],
})
export class SurveyBuilderModule {}
