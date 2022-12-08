import { UserDetailComponent } from './user-detail/user-detail.component';
import { UsersListComponent } from './users-list/users-list.component';
import { AdminsListGuard } from './guards/admins-list.guard';
import { AdminsCreateGuard } from './guards/admins-create.guard';
import { AdminsUpdateGuard } from './guards/admins-update.guard';
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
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
		path: ':page',
		canActivate: [AdminsListGuard],
		component: UsersListComponent,
	},
	{
		path: 'edit/:id',
		canActivate: [AdminsUpdateGuard],
		component: UserDetailComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class UsersRoutingModule {}
