import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobExtraFieldsBuilderRoutingModule } from './job-extra-fields-routing.module';
import { SharedModule } from '@shared/shared.module';
import { SubmitJobExtraFieldsGroupFormComponent } from './submit-job-extra-fields-group-form/submit-job-extra-fields-group-form.component';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
	declarations: [SubmitJobExtraFieldsGroupFormComponent],
	imports: [CommonModule, JobExtraFieldsBuilderRoutingModule, SharedModule, ReactiveFormsModule],
})
export class JobExtraFieldsModule {}
