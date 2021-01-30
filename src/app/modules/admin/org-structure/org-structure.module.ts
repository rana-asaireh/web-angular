import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import { OrgStructureRoutingModule } from './org-structure-routing.module';
import { OrganizationsListComponent } from './organizations-list/organizations-list.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';
import { SubmitOrgStructureFormComponent } from './submit-org-structure/submit-org-structure-form/submit-org-structure-form.component';
import { ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [OrganizationsListComponent, SubmitOrgStructureComponent, SubmitOrgStructureFormComponent],
  imports: [
    CommonModule,
    OrgStructureRoutingModule,
    SharedModule,
    ReactiveFormsModule,
  ],
})
export class OrgStructureModule { }
