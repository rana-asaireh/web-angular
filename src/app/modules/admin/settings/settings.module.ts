import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ThemeComponent } from './theme/theme.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { InputColorComponent } from './theme/input-color/input-color.component';
import { ThemeFormComponent } from './theme/theme-form/theme-form.component';
import { SettingsComponent } from './settings.component';
import { RouterModule } from '@angular/router';
import { AdminSettingsRoutingModule } from './admin-settings-routing.module';
import { NgbNavModule } from '@ng-bootstrap/ng-bootstrap';
import { WebsiteSocialMediaFormComponent } from './theme/website-social-media-form/website-social-media-form.component';
import { EvaluationFormLayoutListComponent } from './theme/evaluation-form-layout-list/evaluation-form-layout-list.component';
import { EvaluationFormLayoutEditorComponent } from './theme/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-editor.component';
import { EvaluationFormLayoutPreviewComponent } from './theme/evaluation-form-layout-list/evaluation-form-layout-editor/evaluation-form-layout-preview/evaluation-form-layout-preview.component';
import { ContentViewerComponent, EmbeddedComponents } from './dynamic-content-viewer';
import { EvaluationFormModule } from '../evaluation-form/evaluation-form.module';

@NgModule({
	declarations: [
		ThemeComponent,
		InputColorComponent,
		ThemeFormComponent,
		SettingsComponent,
		WebsiteSocialMediaFormComponent,
		EvaluationFormLayoutListComponent,
		EvaluationFormLayoutEditorComponent,
		EvaluationFormLayoutPreviewComponent,
		ContentViewerComponent,
	],
	imports: [
		CommonModule,
		SharedModule,
		ReactiveFormsModule,
		RouterModule,
		AdminSettingsRoutingModule,
		NgbNavModule,
		EvaluationFormModule,
	],
	providers: [EmbeddedComponents],
})
export class SettingsModule {}
