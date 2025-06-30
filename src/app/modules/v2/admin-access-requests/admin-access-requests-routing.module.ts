import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AdminAccessRequestsListComponent } from './components/admin-access-requests-list/admin-access-requests-list.component';
import { ListGuard } from './guards/list.guard';

const routes: Routes = [
	{
		path: '',
		canActivate: [ListGuard],
		component: AdminAccessRequestsListComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class AdminAccessRequestsRoutingModule {}
