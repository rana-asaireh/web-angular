import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AddNewEmployeeFormComponent } from './add-new-employee-form/add-new-employee-form.component';

const routes: Routes = [{ path: 'add-employee', component: AddNewEmployeeFormComponent }];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class InternalDatabaseRoutingModule {}
