import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OrgUnitsListComponent } from './org-structure-units/org-units-list/org-units-list.component';
import { OrgListComponent } from './org-list/org-list.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';
import { CreateGuard } from '../roles/guards/create.guard';
import { UpdateGuard } from './guards/update.guard';
import { OrgStructurePreviewComponent } from './org-structure-preview/org-structure-preview.component';
import { OrgUnitsListGuard } from './org-structure-units/guards/org-units-list.guard';
import { OrgStructureListGuard } from './guards/list.guard';

const routes: Routes = [
	{ path: 'create', component: SubmitOrgStructureComponent },
	{ path: 'update/:id', component: SubmitOrgStructureComponent },
	{ path: 'preview/:id', component: OrgStructurePreviewComponent, canActivate: [OrgUnitsListGuard] },
	{ path: 'units/:id', component: OrgUnitsListComponent, canActivate: [OrgUnitsListGuard] },
	{ path: '', component: OrgListComponent, canActivate: [OrgStructureListGuard] },
	{ path: 'create', component: SubmitOrgStructureComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: SubmitOrgStructureComponent, canActivate: [UpdateGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class OrgStructureRoutingModule {}
