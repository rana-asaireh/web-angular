import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import { OrgStructureRoutingModule } from './org-structure-routing.module';
import { OrganizationsListComponent } from './organizations-list/organizations-list.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';
import { SubmitOrgStructureFormComponent } from './submit-org-structure/submit-org-structure-form/submit-org-structure-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { OrgUnitsListComponent } from './org-structure-units/org-units-list/org-units-list.component';
import { OrgUnitSubmitComponent } from './org-structure-units/org-unit-submit/org-unit-submit.component';
import { OrgUnitSubmitFormComponent } from './org-structure-units/org-unit-submit/org-unit-submit-form/org-unit-submit-form.component';

@NgModule({
	declarations: [
		OrganizationsListComponent,
		SubmitOrgStructureComponent,
		SubmitOrgStructureFormComponent,
		OrgUnitsListComponent,
		OrgUnitSubmitComponent,
		OrgUnitSubmitFormComponent,
	],
	imports: [CommonModule, OrgStructureRoutingModule, SharedModule, ReactiveFormsModule],
})
export class OrgStructureModule {}
