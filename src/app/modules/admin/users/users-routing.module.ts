import { UsersListComponent } from './users-list/users-list.component';
import { AdminsListGuard } from './guards/admins-list.guard';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { GrantedAdminsListGuard } from './guards/granted-admins-.guard';
import { UsersGroupListComponent } from './users-group-list/users-group-list.component';
import { UserGroupsListGuard } from './guards/user-groups.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: '',
		canActivate: [AdminsListGuard, NewVersionNavigationGuard],
		component: UsersListComponent,
	},
	{
		path: 'list',
		canActivate: [AdminsListGuard, NewVersionNavigationGuard],
		component: UsersListComponent,
	},
	{
		path: 'granted-users',
		canActivate: [GrantedAdminsListGuard, NewVersionNavigationGuard],
		component: UsersListComponent,
		data: { isGrantedUsersListType: true },
	},
	{
		path: 'group-users',
		component: UsersGroupListComponent,
		canActivate: [UserGroupsListGuard, NewVersionNavigationGuard],
	},
];
@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class UsersRoutingModule {}
