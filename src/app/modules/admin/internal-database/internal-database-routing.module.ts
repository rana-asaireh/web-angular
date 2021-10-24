import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EmployeeProfileComponent } from './internal-database-list/employee-profile/employee-profile.component';
import { InternalDatabaseListComponent } from './internal-database-list/internal-database-list.component';

const routes: Routes = [
	{ path: 'list', component: InternalDatabaseListComponent },
	{ path: 'profile', component: EmployeeProfileComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InternalDatabaseRoutingModule {}
