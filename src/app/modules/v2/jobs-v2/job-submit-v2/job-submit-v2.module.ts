import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JobSubmitV2Component } from './components/job-submit-v2/job-submit-v2.component';
import { SharedModule } from '@shared/shared.module';
import { JobSubmitV2FieldComponent } from './components/job-submit-v2/job-submit-v2-field/job-submit-v2-field.component';
import { JobSubmitV2FieldGroupComponent } from '@v2/jobs-v2/job-submit-v2/components/job-submit-v2/job-submit-v2-field-group/job-submit-v2-field-group.component';

@NgModule({
	declarations: [JobSubmitV2Component, JobSubmitV2FieldComponent, JobSubmitV2FieldGroupComponent],
	imports: [CommonModule, SharedModule],
})
export class JobSubmitV2Module {}
