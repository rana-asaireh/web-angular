import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobTemplatesRoutingModule } from './job-templates-routing.module';
import { JobTemplatesListComponent } from './job-templates-list/job-templates-list.component';
import { ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from '@shared/shared.module';
import { JobTemplatesSubmitComponent } from './job-templates-submit/job-templates-submit.component';
import { JobTemplatesFormComponent } from './job-templates-submit/job-templates-form/job-templates-form.component';

@NgModule({
	declarations: [JobTemplatesListComponent, JobTemplatesSubmitComponent, JobTemplatesFormComponent],
	imports: [CommonModule, JobTemplatesRoutingModule, SharedModule, CommonModule, ReactiveFormsModule],
})
export class JobTemplatesModule {}
