import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OrgUnitsListComponent } from './org-structure-units/org-units-list/org-units-list.component';
import { OrgListComponent } from './org-list/org-list.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';
import { CreateGuard } from './guards/create.guard';
import { UpdateGuard } from './guards/update.guard';
import { OrgUnitsListGuard } from './org-structure-units/guards/org-units-list.guard';
import { OrgStructureListGuard } from './guards/list.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{ path: 'create', component: SubmitOrgStructureComponent, canActivate: [CreateGuard] },
	{ path: 'units/:id', component: OrgUnitsListComponent, canActivate: [OrgUnitsListGuard] },
	{ path: '', component: OrgListComponent, canActivate: [OrgStructureListGuard, NewVersionNavigationGuard] },
	{ path: 'update/:id', component: SubmitOrgStructureComponent, canActivate: [UpdateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class OrgStructureRoutingModule {}
