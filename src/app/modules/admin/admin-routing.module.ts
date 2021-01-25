import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { UsersComponent } from './users/users.component';
import UsersRoutes from './users/users-routes';
import DropdownRoutes from './dropdown-values/dropdown-values-routes';
import { DropdownValuesComponent } from './dropdown-values/dropdown-values.component';
import { SettingsComponent } from './settings/settings.component';
import SettingsRoute from './settings/settings-routes';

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
	{
		path: 'settings',
		component: SettingsComponent,
		children: SettingsRoute,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AdminRoutingModule {}
