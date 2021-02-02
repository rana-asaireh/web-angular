import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OrgUnitsListComponent } from './org-structure-units/org-units-list/org-units-list.component';
import { OrgListComponent } from './org-list/org-list.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';
import { CreateGuard } from '../roles/guards/create.guard';
import { UpdateGuard } from './guards/update.guard';

const routes: Routes = [
	{ path: 'create', component: SubmitOrgStructureComponent },
	{ path: 'update/:id', component: SubmitOrgStructureComponent },
	{ path: 'unit-list/:id', component: OrgUnitsListComponent },
	{ path: '', component: OrgListComponent },
	{ path: 'create', component: SubmitOrgStructureComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: SubmitOrgStructureComponent, canActivate: [UpdateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class OrgStructureRoutingModule {}
