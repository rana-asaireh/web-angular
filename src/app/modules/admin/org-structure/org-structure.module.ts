import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SharedModule } from '../../../shared/shared.module';
import { OrgStructureRoutingModule } from './org-structure-routing.module';
import { SelectOrgTypeComponent } from './select-org-type/select-org-type.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';
import { SubmitOrgStructureFormComponent } from './submit-org-structure/submit-org-structure-form/submit-org-structure-form.component';
import { ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [SelectOrgTypeComponent, SubmitOrgStructureComponent, SubmitOrgStructureFormComponent],
  imports: [
    CommonModule,
    OrgStructureRoutingModule,
    SharedModule,
    ReactiveFormsModule,
  ],
})
export class OrgStructureModule { }
