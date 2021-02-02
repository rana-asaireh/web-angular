import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OrgListComponent } from './org-list/org-list.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';
import { CreateGuard } from '../roles/guards/create.guard';
import { UpdateGuard } from './guards/update.guard';
import { OrgStructurePreviewComponent } from './org-structure-preview/org-structure-preview.component';

const routes: Routes = [
	{ path: '', component: OrgListComponent },
	{ path: 'create', component: SubmitOrgStructureComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: SubmitOrgStructureComponent, canActivate: [UpdateGuard] },
	{ path: 'preview/:id', component: OrgStructurePreviewComponent },
	{
		path: 'units',
		loadChildren: () =>
			import('./org-structure-units/org-structure-units.module').then(m => m.OrgStructureUnitsModule),
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class OrgStructureRoutingModule {}
