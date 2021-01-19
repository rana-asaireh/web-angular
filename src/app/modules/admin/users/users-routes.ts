import { Routes } from '@angular/router';
import { UserDetailComponent } from './user-detail/user-detail.component';
import { UsersListComponent } from './users-list/users-list.component';
import { AdminsListGuard } from './guards/admins-list.guard';
import { AdminsCreateGuard } from './guards/admins-create.guard';
import { AdminsUpdateGuard } from './guards/admins-update.guard';
const routes: Routes = [
	{
		path: '',
		canActivate: [AdminsListGuard],
		component: UsersListComponent,
	},
	{
		path: 'create',
		canActivate: [AdminsCreateGuard],
		component: UserDetailComponent,
	},
	{
		path: ':id',
		canActivate: [AdminsUpdateGuard],
		component: UserDetailComponent,
	}	
];

export default routes;
