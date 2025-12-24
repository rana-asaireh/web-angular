import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { ExtraFieldsComponent } from './components/extra-fields/extra-fields.component';
import { ExtraFieldFormComponent } from './components/extra-field-form/extra-field-form.component';
import { ExtraFieldsPermissionGuard } from './guards/extra-fields-v2.guard';
import { NewVersionNavigationGuard } from '@new-version-app/guards/new-version-navigation-guard';

const routes: Routes = [
	{
		path: ':group',
		component: ExtraFieldsComponent,
		canActivate: [ExtraFieldsPermissionGuard, NewVersionNavigationGuard],
		data: { permissionAction: 'LIST' },
	},
	{
		path: ':group/create',
		component: ExtraFieldFormComponent,
		canActivate: [ExtraFieldsPermissionGuard],
		data: { permissionAction: 'CREATE' },
	},
	{
		path: ':group/update/:id',
		component: ExtraFieldFormComponent,
		canActivate: [ExtraFieldsPermissionGuard],
		data: { permissionAction: 'UPDATE' },
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class ExtraFieldsV2RoutingModule {}
