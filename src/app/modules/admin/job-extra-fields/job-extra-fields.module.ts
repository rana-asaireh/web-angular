import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobExtraFieldsBuilderRoutingModule } from './job-extra-fields-routing.module';
import { SharedModule } from '@shared/shared.module';
import { JobExtraInputFieldListComponent } from './components/job-extra-input-field-list/job-extra-input-field-list.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ExtraFieldsV2Module } from '@v2/extra-fields-v2/extra-fields-v2.module';
import { JobPostExtraFieldSubmissionFromComponent } from './components/job-post-extra-field-submission-from/job-post-extra-field-submission-from.component';

@NgModule({
	declarations: [JobExtraInputFieldListComponent, JobPostExtraFieldSubmissionFromComponent],
	imports: [CommonModule, JobExtraFieldsBuilderRoutingModule, SharedModule, ReactiveFormsModule, ExtraFieldsV2Module],
})
export class JobExtraFieldsModule {}
