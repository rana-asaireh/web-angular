import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { JobExtraFieldsBuilderRoutingModule } from './job-extra-fields-routing.module';
import { SharedModule } from '@shared/shared.module';
import { JobExtraInputFieldGroupComponent } from './components/job-extra-input-field-group/job-extra-input-field-group.component';
import { ReactiveFormsModule } from '@angular/forms';
import { JobExtraInputFieldItemComponent } from './components/job-extra-input-field-item/job-extra-input-field-item.component';

@NgModule({
	declarations: [JobExtraInputFieldGroupComponent, JobExtraInputFieldItemComponent],
	imports: [CommonModule, JobExtraFieldsBuilderRoutingModule, SharedModule, ReactiveFormsModule],
})
export class JobExtraFieldsModule {}
