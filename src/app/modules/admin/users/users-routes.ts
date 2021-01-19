import { Routes } from '@angular/router';
import { UserDetailComponent } from './user-detail/user-detail.component';
import { UsersListComponent } from './users-list/users-list.component';
import { AdminsListGuard } from './guards/admins-list.guard';
const routes: Routes = [
	{
		path: '',
		canActivate: [AdminsListGuard],
		component: UsersListComponent,
	},
	{
		path: ':userId',
		component: UserDetailComponent,
	},
];

export default routes;
