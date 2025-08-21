import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '@shared/shared.module';
import { OrgStructureRoutingModule } from './org-structure-routing.module';
import { OrgListComponent } from './org-list/org-list.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';
import { SubmitOrgStructureFormComponent } from './submit-org-structure/submit-org-structure-form/submit-org-structure-form.component';
import { ReactiveFormsModule } from '@angular/forms';
import { OrgUnitsListComponent } from './org-structure-units/org-units-list/org-units-list.component';
import { OrgUnitSubmitComponent } from './org-structure-units/org-unit-submit/org-unit-submit.component';
import { OrgUnitSubmitFormComponent } from './org-structure-units/org-unit-submit/org-unit-submit-form/org-unit-submit-form.component';
import { FullNamePipe } from '@shared/pipes/full-name.pipe';
import { OrgUnitExtraApproversFormComponent } from './org-structure-units/org-struct-approvers/org-struct-approvers-submit-form/org-struct-approvers-submit-form.component';
import { OrgUnitExtraApproversComponent } from './org-structure-units/org-struct-approvers/org-struct-approvers.component';
import { OrgProfileInfoComponent } from './org-profile-info/org-profile-info.component';
import { OrgStructureApproversComponent } from './org-structure-units/org-structure-approvers/org-structure-approvers.component';
import { OrgUnitApproversFormComponent } from './org-structure-units/org-unit-submit/org-unit-approvers-form/org-unit-approvers-form.component';
import { OrgStructureApproversModalComponent } from './org-structure-units/org-structure-approvers-modal/org-structure-approvers-modal.component';

@NgModule({
	declarations: [
		OrgListComponent,
		SubmitOrgStructureComponent,
		SubmitOrgStructureFormComponent,
		OrgUnitsListComponent,
		OrgUnitSubmitComponent,
		OrgUnitExtraApproversComponent,
		OrgUnitSubmitFormComponent,
		OrgUnitExtraApproversFormComponent,
		OrgProfileInfoComponent,
		OrgStructureApproversComponent,
		OrgUnitApproversFormComponent,
		OrgStructureApproversModalComponent,
	],
	providers: [FullNamePipe],
	imports: [CommonModule, OrgStructureRoutingModule, SharedModule, ReactiveFormsModule],
})
export class OrgStructureModule {}
