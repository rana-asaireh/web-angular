import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { OrgStructureRoutingModule } from './org-structure-routing.module';
import { OrgListComponent } from './org-list/org-list.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';
import { SubmitOrgStructureFormComponent } from './submit-org-structure/submit-org-structure-form/submit-org-structure-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { OrgStructurePreviewComponent } from './org-structure-preview/org-structure-preview.component';
import { ChartUnitComponent } from './org-structure-preview/chart-unit/chart-unit.component';
import { OrgUnitsListComponent } from './org-structure-units/org-units-list/org-units-list.component';
import { OrgUnitSubmitComponent } from './org-structure-units/org-unit-submit/org-unit-submit.component';
import { OrgUnitSubmitFormComponent } from './org-structure-units/org-unit-submit/org-unit-submit-form/org-unit-submit-form.component';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { ChartActionComponent } from './org-structure-preview/chart-action/chart-action.component';

@NgModule({
	declarations: [
		OrgListComponent,
		SubmitOrgStructureComponent,
		SubmitOrgStructureFormComponent,
		OrgStructurePreviewComponent,
		ChartUnitComponent,
		OrgUnitsListComponent,
		OrgUnitSubmitComponent,
		OrgUnitSubmitFormComponent,
		ChartActionComponent,
	],
	providers: [FullNamePipe],
	imports: [CommonModule, OrgStructureRoutingModule, SharedModule, ReactiveFormsModule],
})
export class OrgStructureModule {}
