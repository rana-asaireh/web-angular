import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { EmailTemplatesRoutingModule } from './email-templates-routing.module';
import { TemplatesContainerComponent } from './templates-container/templates-container.component';
import { SideMenuComponent } from './templates-container/side-menu/side-menu.component';
import { EditorFormComponent } from './templates-container/editor-form/editor-form.component';
import { SharedModule } from '../../../shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { EmailTemplatePreviewComponent } from './email-template-preview/email-template-preview.component';

@NgModule({
	declarations: [TemplatesContainerComponent, SideMenuComponent, EditorFormComponent, EmailTemplatePreviewComponent],
	imports: [CommonModule, EmailTemplatesRoutingModule, SharedModule, ReactiveFormsModule],
})
export class EmailTemplatesModule {}
