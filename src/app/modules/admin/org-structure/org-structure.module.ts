import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import { OrgStructureRoutingModule } from './org-structure-routing.module';
import { OrgListComponent } from './org-list/org-list.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';
import { SubmitOrgStructureFormComponent } from './submit-org-structure/submit-org-structure-form/submit-org-structure-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { OrgStructurePreviewComponent } from './org-structure-preview/org-structure-preview.component';
import { ChartUnitComponent } from './org-structure-preview/chart-unit/chart-unit.component';

@NgModule({
	declarations: [
		OrgListComponent,
		SubmitOrgStructureComponent,
		SubmitOrgStructureFormComponent,
		OrgStructurePreviewComponent,
		ChartUnitComponent,
	],
	imports: [CommonModule, OrgStructureRoutingModule, SharedModule, ReactiveFormsModule],
})
export class OrgStructureModule {}
