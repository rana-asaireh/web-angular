import { Routes } from '@angular/router';
import { ListGuard } from './guards/list.guard';
import { RolesListComponent } from './roles-list/roles-list.component';
import { RolesSubmitComponent } from './roles-submit/roles-submit.component';

const routes: Routes = [
	{
		path: '',
		component: RolesListComponent,
		canActivate: [ListGuard],
	},
	{
		path: 'create',
		component: RolesSubmitComponent,
		canActivate: [ListGuard],
	},
	{
		path: 'update/:id',
		component: RolesSubmitComponent,
		canActivate: [ListGuard],
	},
];

export default routes;
