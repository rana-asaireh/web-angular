import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { VisaManagementFormComponent } from './visa-management-form/visa-management-form.component';
import { VisaManagementListComponent } from './visa-management-list/visa-management-list.component';

const routes: Routes = [
	{ path: '', component: VisaManagementListComponent },
	{ path: 'create', component: VisaManagementFormComponent },
	{ path: 'update/:id', component: VisaManagementFormComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class VisaManagementRoutingModule {}
