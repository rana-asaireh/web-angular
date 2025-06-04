import { UsersListComponent } from './users-list/users-list.component';
import { AdminsListGuard } from './guards/admins-list.guard';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { GrantedAdminsListGuard } from './guards/granted-admins-.guard';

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
];
@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class UsersRoutingModule {}
