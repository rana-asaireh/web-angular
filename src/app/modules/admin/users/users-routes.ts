import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminsListGuard } from './guards/admins-list.guard';
import { UserDetailComponent } from './user-detail/user-detail.component';
import { UsersListComponent } from './users-list/users-list.component';
import { UsersComponent } from './users.component';

const routes: Routes = [
	{
		path: 'users',
		component: UsersComponent,
		children: [
			{
				path: 'users-list',
				component: UsersListComponent,
				canActivate: [AdminsListGuard],
			},
			{
				path: 'user-detail',
				component: UserDetailComponent,
			},
		],
	},
];

export default routes;
