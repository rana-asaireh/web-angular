import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { OrgStructurePreviewComponent } from './org-structure-preview/org-structure-preview.component';
import { OrganizationsListComponent } from './organizations-list/organizations-list.component';
import { SubmitOrgStructureComponent } from './submit-org-structure/submit-org-structure.component';

const routes: Routes = [
	{ path: '', component: OrganizationsListComponent },
	{ path: 'create', component: SubmitOrgStructureComponent },
	{ path: 'preview', component: OrgStructurePreviewComponent },
	{ path: 'update/:id', component: SubmitOrgStructureComponent },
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
