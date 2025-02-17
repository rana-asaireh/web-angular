import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EditEmployeeFormComponent } from './edit-employee-form/edit-employee-form.component';
import { canEditInternalDatabaseGuard } from './guards/can-edit-internal-database.guard';
import { canViewInternalDatabaseGuard } from './guards/can-view-internal-database.guard';
import { InternalDatabaseV1Guard } from './guards/internal-database-v1.guard';

const routes: Routes = [
	{
		path: 'edit/:id',
		component: EditEmployeeFormComponent,
		canActivate: [InternalDatabaseV1Guard, canEditInternalDatabaseGuard],
	},
	{
		path: 'view/:id',
		component: EditEmployeeFormComponent,
		canActivate: [InternalDatabaseV1Guard, canViewInternalDatabaseGuard],
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InternalDatabaseRoutingModule {}
