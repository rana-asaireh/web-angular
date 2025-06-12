import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NgbNavModule, NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

import { AlertTemplatesRoutingModule } from './alert-templates-routing.module';
import { TemplatesContainerComponent } from './templates-container/templates-container.component';
import { SideMenuComponent } from './templates-container/side-menu/side-menu.component';
import { EditorFormComponent } from './templates-container/editor-form/editor-form.component';
import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { EmailTemplatePreviewComponent } from './email-template-preview/email-template-preview.component';
import { SmsEditorFormComponent } from './templates-container/sms-editor-form/sms-editor-form.component';
import { DateTimeCounterModalComponent } from './templates-container/date-time-counter-modal/date-time-counter-modal.component';

@NgModule({
	declarations: [
		TemplatesContainerComponent,
		SideMenuComponent,
		EditorFormComponent,
		EmailTemplatePreviewComponent,
		SmsEditorFormComponent,
		DateTimeCounterModalComponent,
	],
	imports: [
		CommonModule,
		AlertTemplatesRoutingModule,
		SharedModule,
		ReactiveFormsModule,
		NgbNavModule,
		NgbTooltipModule,
	],
})
export class AlertTemplatesModule {}
