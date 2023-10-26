import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { SharedEvaluationSurveyModule } from './components/shared-evaluation-survey/shared-evaluation-survey.module';

@NgModule({
	declarations: [],
	imports: [CommonModule, SharedModule],
	exports: [SharedEvaluationSurveyModule],
})
export class SettingsV2Module {}
