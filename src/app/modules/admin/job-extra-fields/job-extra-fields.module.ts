import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobExtraFieldsBuilderRoutingModule } from './job-extra-fields-routing.module';
import { SharedModule } from '@shared/shared.module';
import { JobExtraInputFieldListComponent } from './components/job-extra-input-field-list/job-extra-input-field-list.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ExtraFieldsModule } from '@v2/extra-fields/extra-fields.module';

@NgModule({
	declarations: [JobExtraInputFieldListComponent],
	imports: [CommonModule, JobExtraFieldsBuilderRoutingModule, SharedModule, ReactiveFormsModule, ExtraFieldsModule],
})
export class JobExtraFieldsModule {}
