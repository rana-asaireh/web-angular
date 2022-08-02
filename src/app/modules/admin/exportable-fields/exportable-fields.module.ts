import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { SharedModule } from '@shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';
import { ExportableFieldsComponent } from './exportable-fields-component/exportable-fields.component';
import { JobExportableFieldsRoutingModule } from './exportable-fields-routing.module';
import { DndModule } from 'ngx-drag-drop';
import { NgbTooltipModule } from '@ng-bootstrap/ng-bootstrap';

@NgModule({
	declarations: [ExportableFieldsComponent],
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
