import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CreateGuard } from './guards/create.guard';
import { ListGuard } from './guards/list.guard';
import { UpdateGuard } from './guards/update.guard';
import { VisaManagementFormComponent } from './visa-management-form/visa-management-form.component';
import { VisaManagementListComponent } from './visa-management-list/visa-management-list.component';

const routes: Routes = [
	{ path: '', component: VisaManagementListComponent, canActivate: [ListGuard] },
	{ path: 'create', component: VisaManagementFormComponent, canActivate: [CreateGuard] },
	{ path: 'update/:id', component: VisaManagementFormComponent, canActivate: [UpdateGuard] },
	{ path: ':page', component: VisaManagementListComponent, canActivate: [ListGuard] },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class VisaManagementRoutingModule {}
