import { Routes } from '@angular/router';
import { CreateGuard } from './guards/create.guard';
import { ListGuard } from './guards/list.guard';
import { UpdateGuard } from './guards/update.guard';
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
		canActivate: [CreateGuard],
	},
	{
		path: 'update/:id',
		component: RolesSubmitComponent,
		canActivate: [UpdateGuard],
	},
];

export default routes;
