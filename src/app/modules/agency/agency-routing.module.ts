import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AgencyComponent } from './agency.component';
import { AgenciesListComponent } from './agencies-list/agencies-list.component';
import { ListGuard } from './guards/list.guard';
import { IsAdminGuard } from '../admin/guards/isAdmin.guard';

const routes: Routes = [
	{ path: 'list', component: AgenciesListComponent, canActivate: [ListGuard] },
	{ path: 'details/:id', component: AgencyComponent, canActivate: [IsAdminGuard] },
	{ path: '', component: AgencyComponent },
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AgencyRoutingModule {}
