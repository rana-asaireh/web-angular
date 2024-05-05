import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JobSubmitV2Component } from './components/job-submit-v2/job-submit-v2.component';
import { SharedModule } from '@shared/shared.module';
import { JobSubmitV2FieldComponent } from './components/job-submit-v2/job-submit-v2-field/job-submit-v2-field.component';

@NgModule({
	declarations: [JobSubmitV2Component, JobSubmitV2FieldComponent],
	imports: [CommonModule, SharedModule],
})
export class JobSubmitV2Module {}
