import { UsersListComponent } from './users-list/users-list.component';
import { AdminsListGuard } from './guards/admins-list.guard';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { GrantedAdminsListGuard } from './guards/granted-admins-.guard';
import { ListGuard } from '@modules/v2/admin-access-requests/guards/list.guard';

const routes: Routes = [
	{
		path: '',
		canActivate: [AdminsListGuard],
		component: UsersListComponent,
	},
	{
		path: 'list',
		canActivate: [GrantedAdminsListGuard],
		component: UsersListComponent,
	},
	{
		path: 'granted-users',
		canActivate: [GrantedAdminsListGuard],
		component: UsersListComponent,
		data: { isGrantedUsersListType: true },
	},
	{
		path: 'access-requests',
		canActivate: [ListGuard],
		loadChildren: () =>
			import('src/app/modules/v2/admin-access-requests/admin-access-requests.module').then(
				m => m.AdminAccessRequestsModule,
			),
	},
];
@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class UsersRoutingModule {}
