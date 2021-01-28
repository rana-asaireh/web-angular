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
		canActivate: [ListGuard]
	},
	{
		path: 'submit',
		component: RolesSubmitComponent,
		canActivate: [CreateGuard]
	},
	{
		path: 'submit/:id',
		component: RolesSubmitComponent,
		canActivate: [UpdateGuard]
	},
];

export default routes;
