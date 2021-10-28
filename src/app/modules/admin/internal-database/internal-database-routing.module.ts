import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AddNewEmployeeFormComponent } from './add-new-employee-form/add-new-employee-form.component';
import { EmployeeProfileComponent } from './internal-database-list/employee-profile/employee-profile.component';
import { InternalDatabaseListComponent } from './internal-database-list/internal-database-list.component';

const routes: Routes = [
	{ path: 'list', component: InternalDatabaseListComponent },
	{ path: 'profile', component: EmployeeProfileComponent },
	{ path: 'add-employee', component: AddNewEmployeeFormComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InternalDatabaseRoutingModule {}
