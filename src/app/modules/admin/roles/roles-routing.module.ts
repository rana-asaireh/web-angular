import { RouterModule, Routes } from '@angular/router';
import { ListGuard } from './guards/list.guard';
import { RolesListComponent } from './roles-list/roles-list.component';
import { RolesSubmitComponent } from './roles-submit/roles-submit.component';
import { UpdateGuard } from './guards/update.guard';
import { CreateGuard } from './guards/create.guard';
import { NgModule } from '@angular/core';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: '',
		component: RolesListComponent,
		canActivate: [ListGuard, NewVersionNavigationGuard],
	},
	{
		path: 'create',
		component: RolesSubmitComponent,
		canActivate: [CreateGuard],
	},
	{
		path: 'update/:id',
		component: RolesSubmitComponent,
		canActivate: [UpdateGuard],
	},
	{
		path: 'view/:id',
		component: RolesSubmitComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class RolesRoutingModule {}
