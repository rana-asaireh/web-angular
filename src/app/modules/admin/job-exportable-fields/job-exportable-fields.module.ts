import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { JobExportableFieldsComponent } from './job-exportable-fields-component/job-exportable-fields.component';
import { JobExportableFieldsRoutingModule } from './job-exportable-fields-routing.module';
import { DndModule } from 'ngx-drag-drop';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [JobExportableFieldsComponent],
	imports: [
		CommonModule,
		JobExportableFieldsRoutingModule,
		SharedModule,
		DndModule,
		ReactiveFormsModule,
		NgbTooltipModule,
	],
})
export class JobExportableFieldsModule {}
