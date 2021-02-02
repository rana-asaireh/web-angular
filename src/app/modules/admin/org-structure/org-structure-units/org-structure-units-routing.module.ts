import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OrgUnitsListGuard } from './guards/org-units-list.guard';
import { OrgUnitsListComponent } from './org-units-list/org-units-list.component';

const routes: Routes = [{ path: ':id', component: OrgUnitsListComponent, canActivate: [OrgUnitsListGuard] }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class OrgStructureUnitsRoutingModule {}
