import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { OrgStructureUnitsRoutingModule } from './org-structure-units-routing.module';
import { OrgUnitsListComponent } from './org-units-list/org-units-list.component';

@NgModule({
	declarations: [OrgUnitsListComponent],
	imports: [CommonModule, OrgStructureUnitsRoutingModule],
})
export class OrgStructureUnitsModule {}
