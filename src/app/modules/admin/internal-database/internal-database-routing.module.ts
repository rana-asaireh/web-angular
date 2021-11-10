import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EditEmployeeFormComponent } from './edit-employee-form/edit-employee-form.component';

const routes: Routes = [
	{ path: 'edit/:id', component: EditEmployeeFormComponent },
	{ path: 'view/:id', component: EditEmployeeFormComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InternalDatabaseRoutingModule {}
