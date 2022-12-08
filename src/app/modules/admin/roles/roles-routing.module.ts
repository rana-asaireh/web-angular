import { RouterModule, Routes } from '@angular/router';
import { ListGuard } from './guards/list.guard';
import { RolesListComponent } from './roles-list/roles-list.component';
import { RolesSubmitComponent } from './roles-submit/roles-submit.component';
import { UpdateGuard } from './guards/update.guard';
import { CreateGuard } from './guards/create.guard';
import { NgModule } from '@angular/core';

const routes: Routes = [
	{
		path: '',
		component: RolesListComponent,
		canActivate: [ListGuard],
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
	{
		path: ':page',
		component: RolesListComponent,
		canActivate: [ListGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class RolesRoutingModule {}
