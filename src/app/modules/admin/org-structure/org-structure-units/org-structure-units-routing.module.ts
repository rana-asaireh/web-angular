import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OrgUnitsListComponent } from './org-units-list/org-units-list.component';

const routes: Routes = [{ path: '', component: OrgUnitsListComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class OrgStructureUnitsRoutingModule {}
