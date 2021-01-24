import { Routes } from '@angular/router';
import { ListGuard } from './guards/list.guard';
import { RolesListComponent } from './roles-list/roles-list.component';

const routes: Routes = [
	{
		path: '',
		component: RolesListComponent,
		canActivate: [ListGuard]
	}
];

export default routes;
