import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobExtraFieldsBuilderRoutingModule } from './job-extra-fields-routing.module';
import { SharedModule } from '@shared/shared.module';
import { JobExtraInputFieldListComponent } from './components/job-extra-input-field-list/job-extra-input-field-list.component';
import { ReactiveFormsModule } from '@angular/forms';
import { JobExtraInputFieldItemComponent } from './components/job-extra-input-field-item/job-extra-input-field-item.component';

@NgModule({
	declarations: [JobExtraInputFieldListComponent, JobExtraInputFieldItemComponent],
	imports: [CommonModule, JobExtraFieldsBuilderRoutingModule, SharedModule, ReactiveFormsModule],
})
export class JobExtraFieldsModule {}
