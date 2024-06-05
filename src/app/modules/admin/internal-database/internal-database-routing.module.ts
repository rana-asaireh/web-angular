import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EditEmployeeFormComponent } from './edit-employee-form/edit-employee-form.component';
import { InternalDatabaseGuard } from './guards/internal-database.guard';
import { canEditInternalDatabaseGuard } from './guards/can-edit-internal-database.guard';
import { canViewInternalDatabaseGuard } from './guards/can-view-internal-database.guard';

const routes: Routes = [
	{
		path: 'edit/:id',
		component: EditEmployeeFormComponent,
		canActivate: [InternalDatabaseGuard, canEditInternalDatabaseGuard],
	},
	{
		path: 'view/:id',
		component: EditEmployeeFormComponent,
		canActivate: [InternalDatabaseGuard, canViewInternalDatabaseGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InternalDatabaseRoutingModule {}
