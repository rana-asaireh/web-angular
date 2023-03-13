import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobTemplatesRoutingModule } from './job-templates-routing.module';
import { JobTemplatesListComponent } from './job-templates-list/job-templates-list.component';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '@shared/shared.module';
import { JobTemplatesSubmitComponent } from './job-templates-submit/job-templates-submit.component';
import { JobTemplatesFormComponent } from './job-templates-submit/job-templates-form/job-templates-form.component';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { JobTemplatesTranslationFieldsFormComponent } from './job-templates-submit/job-templates-translation-fields-form/job-templates-translation-fields-form.component';

@NgModule({
	declarations: [
		JobTemplatesListComponent,
		JobTemplatesSubmitComponent,
		JobTemplatesFormComponent,
		JobTemplatesTranslationFieldsFormComponent,
	],
	imports: [CommonModule, JobTemplatesRoutingModule, SharedModule, CommonModule, ReactiveFormsModule, NgbModule],
})
export class JobTemplatesModule {}
