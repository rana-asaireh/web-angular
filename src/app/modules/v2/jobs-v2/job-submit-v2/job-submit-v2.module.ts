import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { JobSubmitV2Component } from './components/job-submit-v2/job-submit-v2.component';
import { SharedModule } from '@shared/shared.module';

@NgModule({
	declarations: [JobSubmitV2Component],
	imports: [CommonModule, SharedModule],
})
export class JobSubmitV2Module {}
