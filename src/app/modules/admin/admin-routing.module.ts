import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { UsersComponent } from './users/users.component';
import UsersRoutes from './users/users-routes';
import DropdownRoutes from './dropdown-values/dropdown-values-routes';
import { DropdownValuesComponent } from './dropdown-values/dropdown-values.component';

const routes: Routes = [
	{
		path: 'users',
		component: UsersComponent,
		children: UsersRoutes,
	},
	{
		path: 'dropdown-values',
		component: DropdownValuesComponent,
		children: DropdownRoutes,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AdminRoutingModule {}
