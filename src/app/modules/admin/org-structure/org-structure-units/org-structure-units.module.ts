import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OrgStructureUnitsRoutingModule } from './org-structure-units-routing.module';
import { OrgUnitsListComponent } from './org-units-list/org-units-list.component';
import { OrgUnitSubmitFormComponent } from './org-unit-submit/org-unit-submit-form/org-unit-submit-form.component';

@NgModule({
	declarations: [OrgUnitsListComponent, OrgUnitSubmitFormComponent],
	imports: [CommonModule, OrgStructureUnitsRoutingModule],
})
export class OrgStructureUnitsModule {}
